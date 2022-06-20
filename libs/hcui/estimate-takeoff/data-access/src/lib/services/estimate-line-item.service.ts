import { Observable } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import {
  EstimateLineItem,
  ContentItem,
  EstimateLineItemCreationConfig,
  Catalog,
  Origin,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { FilterOptions } from '../models/filter-options';
import { EstimateTakeoffFacade } from '../+state/estimate-takeoff.facade';
import { EstimateTakeoffConfig } from '../config/estimate-takeoff.config';
import DataSource from 'devextreme/data/data_source';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { AuditTrailLoadService } from './audit-trail-load.service';
import { HttpClient } from '@angular/common/http';
import { Guid } from 'guid-typescript';
import { RequestOptions } from '../models/request-options';
import { map, tap } from 'rxjs/operators';
import { CalculateAssemblyPriceLaborRequest } from '../models/calculate-assembly-price-labor-request.model';
import { AssemblyPriceLabor } from '../models/assembly-price-labor.model';
import { TranslocoService } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Store } from '@ngrx/store';
import { auditTrailLoadedSuccess } from '../+state/estimate-takeoff.actions';
import { EstimateTakeoffPartialState } from '../+state/estimate-takeoff.reducer';
import { AssemblyCalculationService } from './assembly-calculation.service';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemService {
  auditTrailDataSource: DataSource;

  isCustomItemSubmitted$: Observable<boolean>;
  isCustomItemSpinnerVisible$: Observable<boolean>;

  constructor(
    @Inject(EstimateTakeoffConfig) private takeoffConfig: EstimateTakeoffConfig,
    private auditTrailLoadService: AuditTrailLoadService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private httpClient: HttpClient,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private store: Store<EstimateTakeoffPartialState>,
    private assemblyCalculationService: AssemblyCalculationService
  ) {}

  createAssembly(assembly: EstimateLineItem) {
    const assemblyLength = assembly.assemblyLength;
    const assemblyCount = assembly.assemblyCount;

    assembly.children = <any>assembly.children.map(
      (child) =>
        <any>{
          ...child,
          discountMultiplier: child.discountMultiplier,
          quantity: this.assemblyCalculationService.calculateTotal(child, assemblyLength, assemblyCount),
          unitPrice: child.unitPrice,
          priceLaborUnit: child.priceLaborUnit,
          labor: child.labor,
        }
    );

    return this.httpClient.post<EstimateLineItem>(
      `${this.takeoffConfig.estimateLineItemURI}/assemblylineitem`,
      assembly
    );
  }

  createEstimateLineItem(estimateLineItem: EstimateLineItem) {
    if (this.isNewCustomItem(estimateLineItem)) {
      return this.httpClient.post<EstimateLineItem>(
        `${this.takeoffConfig.estimateLineItemURI}/customlineitem`,
        estimateLineItem
      );
    }
    const formData = new FormData();
    formData.append('values', JSON.stringify(estimateLineItem));

    return this.httpClient.post<EstimateLineItem>(
      `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem`,
      formData
    );
  }

  calculateAssemblyPriceLabor(
    assemblyQuantity: number,
    estimateLineItem: EstimateLineItem,
    isPriceLaborSplitEnabled: boolean
  ): Observable<AssemblyPriceLabor> {
    const request = <CalculateAssemblyPriceLaborRequest>{
      assemblyQuantity: assemblyQuantity,
      assemblyContents: estimateLineItem.children.map((child) => ({
        discountMultiplier: child.discountMultiplier,
        quantity: child.quantity,
        unitPrice: child.unitPrice,
        priceLaborUnit: child.priceLaborUnit,
        labor: child.labor,
        priceQuantity: child.priceQuantity,
        laborQuantity: child.laborQuantity,
      })),
    };

    const url = isPriceLaborSplitEnabled
      ? `${this.takeoffConfig.estimateLineItemURIV2}/assemblylineitem/calculate-assembly-pricelabor`
      : `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records/calculate-assembly-pricelabor`;
    return this.httpClient.post<AssemblyPriceLabor>(url, request);
  }

  calculateLengthCountAssemblyPriceLabor(
    estimateLineItem: EstimateLineItem,
    isDuplicate: boolean,
    isPriceLaborSplitEnabled: boolean
  ): Observable<AssemblyPriceLabor> {
    const assemblyLength = estimateLineItem.assemblyLength;
    const assemblyCount = estimateLineItem.assemblyCount;
    const request = <CalculateAssemblyPriceLaborRequest>{
      assemblyContents: estimateLineItem.children.map((child) => ({
        discountMultiplier: child.discountMultiplier,
        quantity: this.assemblyCalculationService.calculateTotal(child, assemblyLength, assemblyCount, isDuplicate),
        unitPrice: child.unitPrice,
        priceLaborUnit: child.priceLaborUnit,
        labor: child.labor,
        assemblyLength:
          child.measureType.toLowerCase() === ItemMeasureType.Length && assemblyLength ? assemblyLength : 0,
        assemblyCount: child.measureType.toLowerCase() === ItemMeasureType.Count && assemblyCount ? assemblyCount : 0,
        priceQuantity: child.priceQuantity,
        laborQuantity: child.laborQuantity,
      })),
    };

    const url = `${
      isPriceLaborSplitEnabled ? this.takeoffConfig.estimateLineItemURIV2 : this.takeoffConfig.estimateLineItemURI
    }/assemblylineitem/calculate-pricelabor`;
    return this.httpClient.post<AssemblyPriceLabor>(url, request);
  }

  duplicateAssembly(assembly: EstimateLineItem, isDuplicate: boolean) {
    const assemblyLength = assembly.assemblyLength;
    const assemblyCount = assembly.assemblyCount;

    assembly.children = <any>assembly.children.map(
      (child) =>
        <any>{
          ...child,
          quantity: this.assemblyCalculationService.calculateTotal(child, assemblyLength, assemblyCount, isDuplicate),
        }
    );

    return this.httpClient.post<EstimateLineItem>(
      `${this.takeoffConfig.estimateLineItemURI}/assemblylineitem/duplicate`,
      assembly
    );
  }

  updateEstimateLineItemQuantity(estimateLineItemId: string, quantityNum: number) {
    const formData = new FormData();

    formData.append('key', estimateLineItemId);
    formData.append('values', JSON.stringify({ quantity: quantityNum }));

    return this.httpClient.put(`${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records`, formData);
  }

  updateLineItemQuantities(estimateLineItemId: string, count: number, length: number) {
    const formData = new FormData();

    formData.append('key', estimateLineItemId);
    formData.append('values', JSON.stringify({ count: count, length: length }));

    return this.httpClient.put(`${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records`, formData);
  }

  replaceEstimateLineItem(requestData) {
    //set the id of the selectedLineItem with null because because its not used for replacement on server
    requestData.selectedLineItem.id = null;

    const request = {
      estimateId: requestData.estimateId,
      isReplaceAllEnabled: requestData.isReplaceAllEnabled,
      itemId: requestData.itemId,
      itemToReplaceId: requestData.itemToReplaceId,
      sizeString: requestData.sizeString,
      substituteItem: requestData.selectedLineItem,
    };

    return this.httpClient.put(`${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records/replace`, request);
  }

  getItemsCount(estimateId: string, lineItemId: string, sizeString: string) {
    if (sizeString != null) {
      const encodedSize = encodeURIComponent(sizeString);
      return this.httpClient.get<number>(
        `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records/items-count/${estimateId}/${lineItemId}?sizeString=${encodedSize}`
      );
    }
    return this.httpClient.get<number>(
      `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records/items-count/${estimateId}/${lineItemId}`
    );
  }

  deleteEstimateLineItem(estimateLineItemId: string) {
    const formData = new FormData();
    formData.append('key', estimateLineItemId);
    const httpOptions = {
      body: formData,
    };

    return this.httpClient.delete(`${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records`, httpOptions);
  }

  getDataSourceConfiguration(datasource: DataSource, requestOptions: RequestOptions) {
    if (!requestOptions.authorizationToken)
      throw new Error('Invalid options provided: authorization token was not provided!');
    if (!requestOptions.filterOptions.estimateId)
      throw new Error('Invalid options provided: estimate id was not provided!');

    let loadUrl = this.takeoffConfig.estimateLineItemURI;

    if (requestOptions.filterOptions.catalog === Catalog.Custom) {
      loadUrl += '/customlineitem/records/custom-items';
    } else {
      loadUrl += '/estimatelineitem/records';
    }

    let errorHandlerWithMethod: (error) => void;
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {
        errorHandlerWithMethod = (error) => this.onErrorHandler(method, error);
        return this.onBeforeSend(method, options, requestOptions);
      },
      loadUrl: loadUrl,
      deleteUrl: `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records`,
      updateUrl: `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records`,
      errorHandler: (error) => errorHandlerWithMethod(error),
    };

    options.loadParams = {
      distinctBy: requestOptions.distinctBy,
      estimateId: requestOptions.filterOptions.estimateId,
    };
    const store = AspNetData.createStore(options);
    const loadFunction = this.auditTrailLoadService.getLoadFunction();

    if (loadFunction !== undefined) {
      store.load = loadFunction;
    }

    datasource = new DataSource({
      store: store,
      filter: this.buildFilter(requestOptions.filterOptions),
      onChanged: () => this.store.dispatch(auditTrailLoadedSuccess()),
      reshapeOnPush: true,
    });

    this.auditTrailDataSource = datasource;

    return datasource;
  }

  updateEstimateItemsOnScaleChange(drawingId: string, scaleMultiplierRatio: number) {
    return this.httpClient.post(
      `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/change-scale/${drawingId}`,
      scaleMultiplierRatio
    );
  }

  customItemExists(itemId: string, estimateId: string, itemDescription: string, sizeString: string) {
    const encodedDescription = encodeURIComponent(itemDescription);
    return this.httpClient.get(
      `${this.takeoffConfig.estimateLineItemURI}/customlineitem/records/exists` +
        `?itemId=${itemId}` +
        `&estimateId=${estimateId}` +
        `&itemDescription=${encodedDescription}` +
        `&sizeString=${sizeString}`
    );
  }

  assemblyItemExists(estimateId: string, itemDescription: string) {
    const encodedDescription = encodeURIComponent(itemDescription);
    return this.httpClient.get(
      `${this.takeoffConfig.estimateLineItemURI}/assemblylineitem/records/exists` +
        `?estimateId=${estimateId}` +
        `&itemDescription=${encodedDescription}`
    );
  }

  addAssemblyItem(estimateLineItemCreationConfig: EstimateLineItemCreationConfig) {
    return estimateLineItemCreationConfig.contentProvider.getContentDetails(estimateLineItemCreationConfig.itemId).pipe(
      map((contentItem) => {
        const estimateLineItem = this.mapToEstimateLine(
          estimateLineItemCreationConfig.estimateId,
          { ...contentItem, quantity: 1 },
          estimateLineItemCreationConfig.drawingId,
          estimateLineItemCreationConfig.drawingName
        );
        return estimateLineItem;
      }),
      tap((estimateLineItem) => {
        this.estimateTakeoffFacade.addAssemblyItem(estimateLineItem);
      })
    );
  }

  getAssemblyContents(estimateId: string, assemblyLineItemId: string) {
    return this.httpClient.get<EstimateLineItem[]>(
      `${this.takeoffConfig.estimateLineItemURI}/assemblylineitem/records/get-assembly-contents` +
        `?estimateId=${estimateId}` +
        `&assemblyLineItemId=${assemblyLineItemId}`
    );
  }

  duplicateEstimateLineItem(estimateLineItem: EstimateLineItem) {
    const formData = new FormData();
    formData.append('values', JSON.stringify(estimateLineItem));

    return this.httpClient.post<EstimateLineItem>(
      `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records/duplicate`,
      formData
    );
  }

  createMultipleEstimateLineItems(estimateLineItems: EstimateLineItem[]) {
    return this.httpClient.post<EstimateLineItem[]>(
      `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records`,
      estimateLineItems
    );
  }

  getContentItemDetails(estimateLineItemCreationConfig: EstimateLineItemCreationConfig) {
    return estimateLineItemCreationConfig.contentProvider.getContentDetails(estimateLineItemCreationConfig.itemId).pipe(
      map((contentItem) => {
        const estimateLineItem = this.mapToEstimateLine(
          estimateLineItemCreationConfig.estimateId,
          { ...contentItem, quantity: 1 },
          estimateLineItemCreationConfig.drawingId,
          estimateLineItemCreationConfig.drawingName
        );
        return estimateLineItem;
      })
    );
  }

  deleteEstimateLineItems(keys: string[], estimateId: string) {
    const request = {
      keys,
      estimateId,
    };

    const httpOptions = {
      body: request,
    };

    return this.httpClient.delete(
      `${this.takeoffConfig.estimateLineItemURI}/v2/estimatelineitem/records`,
      httpOptions
    );
  }

  private isNewCustomItem(estimateLineItem: EstimateLineItem) {
    return (
      estimateLineItem.catalog.toLowerCase() === 'custom' &&
      !estimateLineItem.isAssembly &&
      (estimateLineItem.itemId == null || estimateLineItem.itemId === '')
    );
  }

  private mapToEstimateLine(estimateId, contentItem: ContentItem, drawingId = null, drawingName = null) {
    const estimateLineItem: EstimateLineItem = {
      id: Guid.create().toString(),
      itemId: contentItem.itemId,
      itemDescription: contentItem.itemDescription,
      catalog: contentItem.catalog,
      discountMultiplier: 1,
      drawingId: drawingId,
      drawingName: drawingName,
      estimateId: estimateId,
      itemType: contentItem.itemType,
      labor: contentItem.laborHours,
      manufacturer: contentItem.manufacturerName,
      catalogNumber: contentItem.catalogNumber,
      material: contentItem.materialName,
      measureType: contentItem.measureType,
      origin: Origin.Manual,
      priceQuantity: contentItem.priceQuantity,
      laborQuantity: contentItem.laborQuantity,
      priceLaborUnit: contentItem.priceLaborUnit,
      priceLaborUnitDisplayValue: !!contentItem.priceLaborUnit
        ? `${contentItem.priceLaborUnit} ${contentItem.priceLaborUnitMeasure}`
        : '',
      quantity: contentItem.quantity ?? 0,
      sizeString: contentItem.size,
      sizes: [],
      unitPrice: contentItem.unitPrice,
      wbsMetadata: undefined,
      isAssembly: contentItem.children?.length > 0,
      assemblyItemFrequency: 1,
      assemblyItemQuantity: contentItem.quantity ?? 0,
      // Calculated server side
      laborTotal: 0,
      netPrice: 0,
      priceTotal: 0,
    };

    return estimateLineItem;
  }

  private onBeforeSend(method: any, options: any, requestOptions: RequestOptions): any {
    options.headers = {
      Authorization: `Bearer ${requestOptions.authorizationToken}`,
    };

    return options;
  }

  private onErrorHandler(method, error: Error) {
    if (method === 'update') {
      this.toastService.error(`${this.translocoService.translate('estimateTakeoff.changeNotSavedMessage')}`);
    } else {
      this.toastService.error(error.message);
    }
  }

  private buildFilter(filterOptions: FilterOptions) {
    const filter = [['estimateId', '=', filterOptions.estimateId]];
    if (filterOptions.catalog) {
      filter.push(['catalog', '=', filterOptions.catalog]);
    }
    return filter;
  }
}
