import { BehaviorSubject, EMPTY, Observable } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { EstimateLineItem, ContentProvider, ContentItem } from '@hcworkspace/data-models/estimate-models';
import { FilterOptions } from '../models/filter-options';
import { EstimateTakeoffFacade } from '../+state/estimate-takeoff.facade';
import { EstimateTakeoffConfig } from '../config/estimate-takeoff.config';
import DataSource from 'devextreme/data/data_source';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { AuditTrailLoadService } from './audit-trail-load.service'
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Guid } from 'guid-typescript';
import { RequestOptions } from '../models/request-options';
import { map, take } from 'rxjs/operators';
import { CalculateAssemblyPriceLaborRequest } from '../models/price-labor-calculation.request';
import { CalculateAssemblyPriceLaborResponse } from '../models/price-labor-calculation.response';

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

    return this.httpClient.post<EstimateLineItem>(`${this.takeoffConfig.estimateLineItemURI}/estimatelineitem`, formData, this.headers);
  }

  calculateAssemblyPriceLabor(assemblyQuantity: number, estimateLineItem: EstimateLineItem): Observable<CalculateAssemblyPriceLaborResponse> {
    if (!estimateLineItem.isAssembly) {
      return EMPTY;
    }

    const request: CalculateAssemblyPriceLaborRequest = {
      assemblyQuantity: assemblyQuantity,
      assemblyContents: <any>estimateLineItem.children.map(child => <any>{
        discountMultiplier: child.discountMultiplier,
        quantity: child.quantity,
        unitPrice: child.unitPrice,
        priceLaborUnit: child.priceLaborUnit,
        labor: child.labor,
      })
    };

    const url = `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records/calculateassemblypricelabor`;
    return this.httpClient.post<CalculateAssemblyPriceLaborResponse>(url, request, this.headers);
  }

  deleteEstimateLineItem(estimateLineItemId: string) {
    const formData = new FormData();
    formData.append('key', estimateLineItemId);
    const httpOptions = {
      headers: new HttpHeaders({ 'No-Toast-On-Error': 'true' }),
      body: formData
    };

    return this.httpClient.delete(`${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records`, httpOptions);
  }

  loadItems(datasource: DataSource, accessToken: string, requestOptions: RequestOptions) {
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, accessToken),
      loadUrl: `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records`,
      deleteUrl: `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records`,
      insertUrl: `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem`,
      updateUrl: `${this.takeoffConfig.estimateLineItemURI}/estimatelineitem/records`,
      errorHandler: (error) => this.onErrorHandler(error),
    };

    if (requestOptions.distinctBy) {
      options.loadParams = { distinctBy: requestOptions.distinctBy };
    }

    const store = AspNetData.createStore(options);
    const loadFunction = this.auditTrailLoadService.getLoadFunction();

    if (loadFunction !== undefined) {
      store.load = loadFunction;
    }

    datasource = new DataSource({
      store: store,
      filter: this.buildFilter(requestOptions.filterOptions),
      reshapeOnPush: true,
      postProcess: (data) => this.mapWbsTags(data),
    });

    this.auditTrailDataSource = datasource;

    return datasource;
  }

  reloadItems() {
    if (this.auditTrailDataSource) {
      this.auditTrailDataSource.reload();
    }
  }

  updateCustomItemSubmittedSource(shouldClearForm: boolean) {
    this.customItemSubmittedSource.next(shouldClearForm);
  }

  updateCustomItemSpinnerSource(showSpinner: boolean) {
    this.customItemSpinnerSource.next(showSpinner);
  }

  createEstimateLineItemFromCatalog(itemId: string, estimateId: string, contentProvider: ContentProvider) {
    contentProvider
      .getContentDetails(itemId)
      .pipe(
        map((contentItem) => {
          const estimateLineItem = this.mapToEstimateLine(estimateId, contentItem);
          estimateLineItem.children = contentItem.children?.map((component) =>
            this.mapToEstimateLine(estimateId, component)
          );
          return estimateLineItem;
        })
      )
      .subscribe((estimateLineItem) => {
        this.estimateTakeoffFacade.setSelectedEstimateLineItem(estimateLineItem)
      });
  }

  private mapToEstimateLine(estimateId, contentItem: ContentItem) {
    const priceLaborUnit = contentItem.priceLaborUnit === undefined ? '' : contentItem.priceLaborUnit.toString() + ' ';
    const estimateLineItem: EstimateLineItem = {
      id: Guid.create().toString(),
      itemId: contentItem.itemId,
      itemDescription: contentItem.itemDescription,
      catalog: contentItem.catalog,
      discountMultiplier: 1,
      estimateId: estimateId,
      itemType: contentItem.itemType,
      labor: contentItem.laborHours,
      manufacturer: contentItem.manufacturerName,
      catalogNumber: contentItem.catalogNumber,
      material: contentItem.materialName,
      measureType: contentItem.measureType,
      priceLaborUnit: contentItem.priceLaborUnit,
      priceLaborUnitDisplayValue: !!contentItem.priceLaborUnit ? `${contentItem.priceLaborUnit} ${contentItem.priceLaborUnitMeasure}` : '',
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

  //  Method added in order to get the value of datasource dynamic property and store it in another property, `mepWbsTags`.
  // `mepWbsTags` is used to diplay the data in the template as a keyvalue pair.
  private mapWbsTags(data: any) {
    data.map((item: any) => {
      const mepWbsTags: any = {};
      Object.keys(item).map((key) => {
        if (key.startsWith('mepwbsbase')) {
          mepWbsTags[key] = item[key];
        }
      });
      item.mepWbsTags = mepWbsTags;
    });
    return data;
  }

  private onErrorHandler(error: Error) {
    //showing error toaster is done on individual actions
    //on error do not reset custom item form
    this.updateCustomItemSubmittedSource(false);
    this.updateCustomItemSpinnerSource(false);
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
