import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Inject, Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { AssemblyPriceLabor, CalculateAssemblyPriceLaborRequest } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { WbsUpdate } from '@hcworkspace/hcui/wbs/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api'; //accessToken?
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@jsverse/transloco';
import { Store } from '@ngrx/store';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import DataSource from 'devextreme/data/data_source';
import { Observable } from 'rxjs';
import { take, tap } from 'rxjs/operators';
import { auditTrailLoadedSuccess } from '../+state/estimate-takeoff.actions';
import { EstimateTakeoffPartialState } from '../+state/estimate-takeoff.reducer';
import { FilterOptions } from '../models/filter-options';
import { RequestOptions } from '../models/request-options';
import { AssemblyCalculationService } from './assembly-calculation.service';
import { AuditTrailLoadService } from './audit-trail-load.service';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemService {
  auditTrailDataSource: DataSource;
  private estimateItemUpdateNotificationsService = inject(EstimateItemUpdateNotificationsService);

  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
    private auditTrailLoadService: AuditTrailLoadService,
    private httpClient: HttpClient,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private store: Store<EstimateTakeoffPartialState>,
    private assemblyCalculationService: AssemblyCalculationService,
    private authenticateApi: AuthenticateApi
  ) {}

  createAssembly(assembly: EstimateLineItem) {
    return this.httpClient.post<EstimateLineItem>(`${this.estimateLineItemBaseURI}/v2/assemblylineitem`, assembly);
  }

  editAssembly(assembly: EstimateLineItem) {
    return this.httpClient.post<EstimateLineItem>(
      `${this.estimateLineItemBaseURI}/v2/assemblylineitem/replace`,
      assembly
    );
  }

  createComponentLineItem(estimateLineItem: EstimateLineItem) {
    return this.httpClient.post<EstimateLineItem>(
      `${this.estimateLineItemBaseURI}/v2/estimatelineitem/createcomponentlineitem`,
      estimateLineItem
    );
  }

  calculateLengthCountAssemblyPriceLabor(estimateLineItem: EstimateLineItem): Observable<AssemblyPriceLabor> {
    const assemblyLength = estimateLineItem.assemblyLength;
    const assemblyCount = estimateLineItem.assemblyCount;
    const request = <CalculateAssemblyPriceLaborRequest>{
      assemblyCount: assemblyCount,
      assemblyLength: assemblyLength,
      assemblyContents: estimateLineItem.children.map((child) => ({
        discountMultiplier: child.discountMultiplier == null ? 1 : child.discountMultiplier,
        quantity: this.assemblyCalculationService.calculateTotal(child, assemblyLength, assemblyCount),
        unitPrice: child.unitPrice ?? 0,
        netPrice: child.netPrice ?? 0,
        labor: child.labor,
        measureType: child.measureType,
        priceQuantity: child.priceQuantity,
        laborQuantity: child.laborQuantity,
        assemblyProperties: {
          itemFrequency: child.assemblyProperties.itemFrequency,
          itemQuantity: child.assemblyProperties.itemQuantity,
          calculationBase: child.assemblyProperties.calculationBase,
        },
      })),
    };

    const url = `${this.estimateLineItemBaseURI}/v2/assemblylineitem/calculate-pricelabor`;
    return this.httpClient.post<AssemblyPriceLabor>(url, request);
  }

  updateLineItemQuantities(estimateLineItemId: string, count: number, length: number) {
    const formData = new FormData();

    formData.append('key', estimateLineItemId);
    formData.append('values', JSON.stringify({ count: count, length: length }));

    return this.httpClient.put(`${this.estimateLineItemBaseURI}/v2/estimatelineitem/records`, formData);
  }

  replaceEstimateLineItem(request) {
    return this.httpClient.put(`${this.estimateLineItemBaseURI}/v2/estimatelineitem/records/replace`, request).pipe(
      tap(() => {
        // Notify when an item was replaced
        if (request && request.itemId) {
          this.estimateItemUpdateNotificationsService.notifyEstimateItemUpdate();
        }
      })
    );
  }

  getItemsCount(estimateId: string, lineItemId: string, sizeString: string) {
    if (sizeString != null) {
      const encodedSize = encodeURIComponent(sizeString);
      return this.httpClient.get<number>(
        `${this.estimateLineItemBaseURI}/v2/estimatelineitem/records/items-count/${estimateId}/${lineItemId}?sizeString=${encodedSize}`
      );
    }
    return this.httpClient.get<number>(
      `${this.estimateLineItemBaseURI}/v2/estimatelineitem/records/items-count/${estimateId}/${lineItemId}`
    );
  }

  getDataSourceConfiguration(datasource: DataSource, requestOptions: RequestOptions) {
    if (!requestOptions.filterOptions.estimateId)
      throw new Error('Invalid options provided: estimate id was not provided!');

    let loadUrl: string;

    if (requestOptions.filterOptions.catalog === Catalog.Custom) {
      loadUrl = `${this.estimateLineItemBaseURI}/customlineitem/records/custom-items`;
    } else {
      loadUrl = `${this.estimateLineItemBaseURI}/v2/estimatelineitem/records`;
    }

    let errorHandler: (error) => void;
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {
        options.cache = true;

        if (method === 'update') {
          if (options.data) {
            options.data.estimateId = requestOptions.filterOptions.estimateId;
          }
        }

        errorHandler = (error) => this.onErrorHandler(method, error);
        return this.authenticateApi.accessToken$
          .pipe(
            tap((token) => (options.headers = { Authorization: `Bearer ${token}` })),
            take(1)
          )
          .toPromise();
      },
      loadUrl: loadUrl,
      updateUrl: `${this.estimateLineItemBaseURI}/v2/estimatelineitem/records`,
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
      `${this.estimateLineItemBaseURI}/v2/estimatelineitem/change-scale/${drawingId}`,
      scaleMultiplierRatio
    );
  }

  getItemsByAnnotationGroupIds(annotationGroupIds: string[], estimateId: string): Observable<EstimateLineItem[]> {
    let params = new HttpParams();

    annotationGroupIds.forEach((id: string) => {
      params = params.append('AnnotationGroupIds', id);
    });

    params = params.append('EstimateId', estimateId);

    return this.httpClient.get<EstimateLineItem[]>(
      `${this.estimateLineItemBaseURI}/v2/estimatelineitem/records/annotationGroupIds`,
      { params }
    );
  }

  duplicateEstimateLineItems(estimateId: string, estimateLineItems: EstimateLineItem[]): Observable<boolean> {
    const duplicateLineItems = estimateLineItems.map((item) => ({
      id: item.id,
      drawingId: item.drawingId,
      wbsMetadata: item.wbsMetadata,
      workBreakdown1: item.workBreakdown1,
      workBreakdown2: item.workBreakdown2,
      workBreakdown3: item.workBreakdown3,
      workBreakdown4: item.workBreakdown4,
    }));

    return this.httpClient.post<boolean>(`${this.estimateLineItemBaseURI}/v2/estimatelineitem/records/duplicate`, {
      duplicateLineItems,
      estimateId,
    });
  }

  deleteEstimateLineItems(keys: string[]) {
    const request = {
      keys,
    };

    const httpOptions = {
      body: request,
    };

    return this.httpClient.delete(`${this.estimateLineItemBaseURI}/v2/estimatelineitem/records`, httpOptions);
  }

  updateEstimateLineItemsWbs(wbsUpdaterequest: WbsUpdate): Observable<boolean> {
    return this.httpClient.post<boolean>(`${this.estimateLineItemBaseURI}/v2/estimatelineitem/records/wbsupdate`, {
      EstimateId: wbsUpdaterequest.estimateId,
      LineIds: wbsUpdaterequest.lineIds,
      WorkBreakdown1: wbsUpdaterequest.workBreakdown1,
      WorkBreakdown2: wbsUpdaterequest.workBreakdown2,
      WorkBreakdown3: wbsUpdaterequest.workBreakdown3,
      WorkBreakdown4: wbsUpdaterequest.workBreakdown4,
    });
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
