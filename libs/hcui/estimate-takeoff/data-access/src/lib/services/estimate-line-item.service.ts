import { BehaviorSubject, Observable } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import {
  EstimateLineItem,
  ContentItem,
  EstimateLineItemCreationConfig,
  Catalog,
} from '@hcworkspace/data-models/estimate-models';
import { FilterOptions } from '../models/filter-options';
import { EstimateTakeoffFacade } from '../+state/estimate-takeoff.facade';
import { EstimateTakeoffConfig } from '../config/estimate-takeoff.config';
import DataSource from 'devextreme/data/data_source';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { AuditTrailLoadService } from './audit-trail-load.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Guid } from 'guid-typescript';
import { RequestOptions } from '../models/request-options';
import { map } from 'rxjs/operators';
import { CalculateAssemblyPriceLaborRequest } from '../models/calculate-assembly-price-labor-request.model';
import { AssemblyPriceLabor } from '../models/assembly-price-labor.model';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemService {
  headers = { headers: { 'No-Toast-On-Error': 'true' } };
  private customItemSubmittedSource = new BehaviorSubject(false);
  private customItemSpinnerSource = new BehaviorSubject(false);

  auditTrailDataSource: DataSource;

  isCustomItemSubmitted$: Observable<boolean>;
  isCustomItemSpinnerVisible$: Observable<boolean>;

  constructor(
    @Inject(EstimateTakeoffConfig) private takeoffConfig: EstimateTakeoffConfig,
    private auditTrailLoadService: AuditTrailLoadService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private httpClient: HttpClient
  ) {
    this.isCustomItemSubmitted$ = this.customItemSubmittedSource.asObservable();
    this.isCustomItemSpinnerVisible$ = this.customItemSpinnerSource.asObservable();
  }

  createEstimateLineItem(estimateLineItem: EstimateLineItem) {
    const formData = new FormData();
    formData.append('values', JSON.stringify(estimateLineItem));

    return this.httpClient.post<EstimateLineItem>(
      `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem`,
      formData,
      this.headers
    );
  }

  calculateAssemblyPriceLabor(
    assemblyQuantity: number,
    estimateLineItem: EstimateLineItem
  ): Observable<AssemblyPriceLabor> {
    const request: CalculateAssemblyPriceLaborRequest = {
      assemblyQuantity: assemblyQuantity,
      assemblyContents: <any>estimateLineItem.children.map(
        (child) =>
          <any>{
            discountMultiplier: child.discountMultiplier,
            quantity: child.quantity,
            unitPrice: child.unitPrice,
            priceLaborUnit: child.priceLaborUnit,
            labor: child.labor,
          }
      ),
    };

    const url = `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records/calculate-assembly-pricelabor`;
    return this.httpClient.post<AssemblyPriceLabor>(url, request, this.headers);
  }

  updateEstimateLineItemQuantity(estimateLineItemId: string, quantityNum: number) {
    const formData = new FormData();

    formData.append('key', estimateLineItemId);
    formData.append('values', JSON.stringify({ quantity: quantityNum }));

    return this.httpClient.put(
      `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records`,
      formData,
      this.headers
    );
  }

  deleteEstimateLineItem(estimateLineItemId: string) {
    const formData = new FormData();
    formData.append('key', estimateLineItemId);
    const httpOptions = {
      headers: new HttpHeaders({ 'No-Toast-On-Error': 'true' }),
      body: formData,
    };

    return this.httpClient.delete(`${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records`, httpOptions);
  }

  loadItems(datasource: DataSource, accessToken: string, requestOptions: RequestOptions) {
    let loadUrl = `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records`;

    if (requestOptions.filterOptions.catalog === Catalog.Custom) {
      loadUrl += '/custom-items';
    }

    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, accessToken),
      loadUrl: loadUrl,
      deleteUrl: `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records`,
      updateUrl: `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records`,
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
      reshapeOnPush: true,
    });

    this.auditTrailDataSource = datasource;

    return datasource;
  }

  reloadItems() {
    if (this.auditTrailDataSource) {
      this.auditTrailDataSource.reload();
    }
  }

  updateEstimateItemsOnScaleChange(drawingId: string, scaleMultiplierRatio: number) {
    return this.httpClient.post(
      `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/change-scale/${drawingId}`,
      scaleMultiplierRatio
    );
  }

  updateCustomItemSubmittedSource(shouldClearForm: boolean) {
    this.customItemSubmittedSource.next(shouldClearForm);
  }

  updateCustomItemSpinnerSource(showSpinner: boolean) {
    this.customItemSpinnerSource.next(showSpinner);
  }

  createEstimateLineItemFromCatalog(estimateLineItemCreationConfig: EstimateLineItemCreationConfig) {
    this.estimateTakeoffFacade.setSelectedLineItem(undefined);

    estimateLineItemCreationConfig.contentProvider
      .getContentDetails(estimateLineItemCreationConfig.itemId)
      .pipe(
        map((contentItem) => {
          const estimateLineItem = this.mapToEstimateLine(
            estimateLineItemCreationConfig.estimateId,
            contentItem,
            estimateLineItemCreationConfig.drawingId,
            estimateLineItemCreationConfig.drawingName
          );
          estimateLineItem.children = contentItem.children?.map((component) =>
            this.mapToEstimateLine(
              estimateLineItemCreationConfig.estimateId,
              component,
              estimateLineItemCreationConfig.drawingId,
              estimateLineItemCreationConfig.drawingName
            )
          );
          return estimateLineItem;
        })
      )
      .subscribe((estimateLineItem) => {
        this.estimateTakeoffFacade.setSelectedLineItem(estimateLineItem);
      });
  }

  loadTotalLaborFromEstimateLineItem(estimateId: string): Observable<number> {
    return this.httpClient.get<number>(
      `${this.takeoffConfig.estimateLineItemURI}/labor/total/${estimateId}`,
      this.headers
    );
  }

  loadLaborDetailFromEstimateLineItem(estimateId: string): Observable<any> {
    return this.httpClient.get<any>(
      `${this.takeoffConfig.estimateLineItemURI}/labor/detail/${estimateId}`,
      this.headers
    );
  }

  loadTotalPriceFromEstimateLineItem(estimateId: string): Observable<number> {
    return this.httpClient.get<number>(
      `${this.takeoffConfig.estimateLineItemURI}/price/total/${estimateId}`,
      this.headers
    );
  }

  private mapToEstimateLine(estimateId, contentItem: ContentItem, drawingId = null, drawingName = null) {
    const priceLaborUnit = contentItem.priceLaborUnit === undefined ? '' : contentItem.priceLaborUnit.toString() + ' ';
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
      // Calculated server side
      laborTotal: 0,
      netPrice: 0,
      priceTotal: 0,
    };

    return estimateLineItem;
  }

  private onBeforeSend(method: any, options: any, accessToken: string): any {
    options.headers = {
      Authorization: accessToken,
    };

    return options;
  }

  private buildFilter(filterOptions: FilterOptions) {
    const filter = [['estimateId', '=', filterOptions.estimateId]];
    if (filterOptions.catalog) {
      filter.push(['catalog', '=', filterOptions.catalog]);
    }
    return filter;
  }
}
