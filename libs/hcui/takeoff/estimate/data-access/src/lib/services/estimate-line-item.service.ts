import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import DataSource from 'devextreme/data/data_source';
import { take, tap } from 'rxjs/operators';
import { auditTrailLoadedSuccess } from '../+state/estimate-takeoff.actions';
import { EstimateTakeoffPartialState } from '../+state/estimate-takeoff.reducer';
import { StateService } from '../application-services/state.service';
import { EstimateTakeoffConfig } from '../config/estimate-takeoff.config';
import { FilterOptions } from '../models/filter-options';
import { RequestOptions } from '../models/request-options';
import { AuditTrailLoadService } from './audit-trail-load.service';
import { AssemblyCalculationService } from './assembly-calculation.service';
import { Observable } from 'rxjs';
import { AssemblyPriceLabor, CalculateAssemblyPriceLaborRequest } from '@hcworkspace/hcui/takeoff/assemblies/model';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemService {
  auditTrailDataSource: DataSource;

  constructor(
    @Inject(EstimateTakeoffConfig) private takeoffConfig: EstimateTakeoffConfig,
    private auditTrailLoadService: AuditTrailLoadService,
    private httpClient: HttpClient,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private store: Store<EstimateTakeoffPartialState>,
    private stateService: StateService,
    private assemblyCalculationService: AssemblyCalculationService,
  ) {}

  createAssembly(assembly: EstimateLineItem) {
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

    return this.httpClient.post<EstimateLineItem>(
      `${this.takeoffConfig.estimateLineItemURIV2}/estimatelineitem`,
      estimateLineItem
    );
  }

  calculateLengthCountAssemblyPriceLabor(
    estimateLineItem: EstimateLineItem,
    isDuplicate: boolean
  ): Observable<AssemblyPriceLabor> {
    const assemblyLength = estimateLineItem.assemblyLength;
    const assemblyCount = estimateLineItem.assemblyCount;
    const request = <CalculateAssemblyPriceLaborRequest>{
      assemblyCount: assemblyCount,
      assemblyLength: assemblyLength,
      assemblyContents: estimateLineItem.children.map((child) => ({
        discountMultiplier: child.discountMultiplier,
        quantity: this.assemblyCalculationService.calculateTotal(child, assemblyLength, assemblyCount, isDuplicate),
        unitPrice: child.unitPrice,
        labor: child.labor,
        measureType: child.measureType,
        priceQuantity: child.priceQuantity,
        laborQuantity: child.laborQuantity,
      })),
    };

    const url = `${this.takeoffConfig.estimateLineItemURIV2}/assemblylineitem/calculate-pricelabor`;
    return this.httpClient.post<AssemblyPriceLabor>(url, request);
  }

  getAssemblyContents(estimateId: string, assemblyLineItemId: string) {
    return this.httpClient.get<EstimateLineItem[]>(
      `${this.takeoffConfig.estimateLineItemURI}/assemblylineitem/records/get-assembly-contents` +
        `?estimateId=${estimateId}` +
        `&assemblyLineItemId=${assemblyLineItemId}`
    );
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

    return this.httpClient.put(`${this.takeoffConfig.estimateLineItemURIV2}/estimatelineitem/records`, formData);
  }

  updateLineItemQuantities(estimateLineItemId: string, count: number, length: number) {
    const formData = new FormData();

    formData.append('key', estimateLineItemId);
    formData.append('values', JSON.stringify({ count: count, length: length }));

    return this.httpClient.put(`${this.takeoffConfig.estimateLineItemURIV2}/estimatelineitem/records`, formData);
  }

  replaceEstimateLineItem(request) {
    return this.httpClient.put(`${this.takeoffConfig.estimateLineItemURIV2}/estimatelineitem/records/replace`, request);
  }

  getItemsCount(estimateId: string, lineItemId: string, sizeString: string) {
    if (sizeString != null) {
      const encodedSize = encodeURIComponent(sizeString);
      return this.httpClient.get<number>(
        `${this.takeoffConfig.estimateLineItemURIV2}/estimatelineitem/records/items-count/${estimateId}/${lineItemId}?sizeString=${encodedSize}`
      );
    }
    return this.httpClient.get<number>(
      `${this.takeoffConfig.estimateLineItemURIV2}/estimatelineitem/records/items-count/${estimateId}/${lineItemId}`
    );
  }

  getDataSourceConfiguration(datasource: DataSource, requestOptions: RequestOptions) {
    if (!requestOptions.filterOptions.estimateId)
      throw new Error('Invalid options provided: estimate id was not provided!');

    let loadUrl: string;

    if (requestOptions.filterOptions.catalog === Catalog.Custom) {
      loadUrl = `${this.takeoffConfig.estimateLineItemURI}/customlineitem/records/custom-items`;
    } else {
      loadUrl = `${this.takeoffConfig.estimateLineItemURIV2}/estimatelineitem/records`;
    }

    let errorHandler: (error) => void;
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {
        errorHandler = (error) => this.onErrorHandler(method, error);
        return this.stateService.accessToken$
          .pipe(
            tap((token) => (options.headers = { Authorization: `Bearer ${token}` })),
            take(1)
          )
          .toPromise();
      },
      loadUrl: loadUrl,
      updateUrl: `${this.takeoffConfig.estimateLineItemURIV2}/estimatelineitem/records`,
      errorHandler: (error) => errorHandler(error),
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
      `${this.takeoffConfig.estimateLineItemURIV2}/estimatelineitem/change-scale/${drawingId}`,
      scaleMultiplierRatio
    );
  }

  duplicateEstimateLineItem(estimateLineItem: EstimateLineItem) {
    return this.httpClient.post<EstimateLineItem>(
      `${this.takeoffConfig.estimateLineItemURIV2}/estimatelineitem/records/duplicate`,
      estimateLineItem
    );
  }

  deleteEstimateLineItems(keys: string[]) {
    const request = {
      keys,
    };

    const httpOptions = {
      body: request,
    };

    return this.httpClient.delete(`${this.takeoffConfig.estimateLineItemURIV2}/estimatelineitem/records`, httpOptions);
  }

  private isNewCustomItem(estimateLineItem: EstimateLineItem) {
    return (
      estimateLineItem.catalog.toLowerCase() === 'custom' &&
      !estimateLineItem.isAssembly &&
      (estimateLineItem.itemId == null || estimateLineItem.itemId === '')
    );
  }

  private onErrorHandler(method, error: Error) {
    if (method === 'update') {
      this.toastService.error(`${this.translocoService.translate('estimateTakeoffFeature.changeNotSavedMessage')}`);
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
