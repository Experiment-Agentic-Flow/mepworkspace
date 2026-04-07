import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Inject, Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { WbsUpdate } from '@hcworkspace/hcui/wbs/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api'; //accessToken?
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { CreateComponentLineItemRequest, EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@jsverse/transloco';
import { Store } from '@ngrx/store';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { take, tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { auditTrailLoadedSuccess } from '../+state/estimate-takeoff.actions';
import { EstimateTakeoffPartialState } from '../+state/estimate-takeoff.reducer';
import { FilterOptions } from '../models/filter-options';
import { RequestOptions } from '../models/request-options';
import { AssemblyCalculationService } from './assembly-calculation.service';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemService {
  auditTrailDataSource: DataSource;
  private estimateItemUpdateNotificationsService = inject(EstimateItemUpdateNotificationsService);

  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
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

  createComponentLineItem(createComponentLineItemRequest: CreateComponentLineItemRequest) {
    return this.httpClient.post<EstimateLineItem>(
      `${this.estimateLineItemBaseURI}/v1/${createComponentLineItemRequest.estimateId}/components/create`,
      createComponentLineItemRequest
    );
  }

  updateLineItemQuantities(estimateLineItemId: string, count: number, length: number) {
    const formData = new FormData();

    formData.append('key', estimateLineItemId);
    formData.append('values', JSON.stringify({ count: count, length: length }));

    return this.httpClient.put(`${this.estimateLineItemBaseURI}/v2/estimatelineitem/records`, formData);
  }

  replaceEstimateLineItem(estimateId: string, request) {
    return this.httpClient.post(`${this.estimateLineItemBaseURI}/v1/${estimateId}/components/replace`, request).pipe(
      tap(() => {
        // Notify when an item was replaced
        if (request && request.existingItemId) {
          this.estimateItemUpdateNotificationsService.notifyEstimateItemUpdate();
        }
      })
    );
  }

  replaceAssembly(request) {
    return this.httpClient.post(`${this.estimateLineItemBaseURI}/v2/assemblylineitem/replaceAssembly`, request).pipe(
      tap(() => {
        // Notify when an assembly was replaced
        if (request && request.estimateLineItemId) {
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
      loadUrl = `${this.estimateLineItemBaseURI}/v1/${requestOptions.filterOptions.estimateId}/components`;
    } else {
      loadUrl = `${this.estimateLineItemBaseURI}/v2/estimatelineitem/records`;
    }

    let errorHandler: (error) => void;
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {
        options.cache = true;

        if (method === 'update' && options.data?.values) {
          options.data.estimateId = requestOptions.filterOptions.estimateId;

          const parsed = JSON.parse(options.data.values);

          const propertyName = Object.keys(parsed)[0];
          switch (propertyName) {
            case 'netPrice':
            case 'labor':
            case 'discountMultiplier':
              this.updateRequestWithComponentIdentifiers(datasource, options);
              break;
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
      requireTotalCount: true,
      distinctBy: requestOptions.distinctBy,
      estimateId: requestOptions.filterOptions.estimateId,
    };
    const store = AspNetData.createStore(options);

    const wrappedStore = new CustomStore({
      key: 'id',
      load: (loadOptions) =>
        new Promise((resolve, reject) => {
          const loadPromise = store.load(loadOptions as any) as any;
          loadPromise
            .done((data: any, extra: any) => {
              resolve({ data, totalCount: extra?.totalCount });
            })
            .fail(reject);
        }),
      byKey: (key) => store.byKey(key),
      update: (key, values) => store.update(key, values),
    });

    datasource = new DataSource({
      store: wrappedStore,
      filter: this.buildFilter(requestOptions.filterOptions),
      onChanged: () => this.store.dispatch(auditTrailLoadedSuccess()),
      reshapeOnPush: true,
    });

    this.auditTrailDataSource = datasource;

    return datasource;
  }

  getAuditTrailDataSource(estimateId: string) {
    if (!estimateId) throw new Error('Invalid options provided: estimate id was not provided!');

    let errorHandler: (error) => void;
    let datasource: DataSource;
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {
        options.cache = true;

        if (method === 'update' && options.data?.values) {
          options.data.estimateId = estimateId;

          const parsed = JSON.parse(options.data.values);

          const propertyName = Object.keys(parsed)[0];
          switch (propertyName) {
            case 'netPrice':
            case 'labor':
            case 'discountMultiplier':
              this.updateRequestWithComponentIdentifiers(datasource, options);
              break;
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
      loadUrl: `${this.estimateLineItemBaseURI}/v1/${estimateId}/view/audit-trail`,
      updateUrl: `${this.estimateLineItemBaseURI}/v2/estimatelineitem/records`,
      errorHandler: (error) => errorHandler(error),
    };

    options.loadParams = {
      estimateId: estimateId,
    };
    const store = AspNetData.createStore(options);

    const wrappedStore = new CustomStore({
      key: 'id',
      load: (loadOptions) =>
        new Promise((resolve, reject) => {
          const loadPromise = store.load(loadOptions as any) as any;
          loadPromise
            .done((data: any, extra: any) => {
              resolve({ data, totalCount: extra?.totalCount });
            })
            .fail(reject);
        }),
      byKey: (key) => store.byKey(key),
      update: (key, values) => store.update(key, values),
    });

    datasource = new DataSource({
      store: wrappedStore,
      onChanged: () => this.store.dispatch(auditTrailLoadedSuccess()),
      reshapeOnPush: true,
    });

    this.auditTrailDataSource = datasource;

    return datasource;
  }

  private updateRequestWithComponentIdentifiers(dataSource: DataSource<any, any>, options: any) {
    // Find the item in the current data source that matches the composite key sent in the update request125
    let updateItem;
    const itemsStack = [...dataSource.items()];
    while (itemsStack.length > 0) {
      const item = itemsStack.pop();

      const rowKey = item.id;
      const updateKey = options.data.key;
      if (updateKey === rowKey) {
        updateItem = item;
        break;
      }
    }

    if (updateItem) {
      // No longer need to send the composite key that bloats the request. Endpoint is re-used for other updates (discount) so we cannot remove entirely at this time
      options.data.key = JSON.stringify([]);
      options.data.itemId = updateItem.itemId;
      options.data.sizeString = updateItem.sizeString;
      options.data.alternateReplacedId = updateItem.replacedId;
      options.data.isDesignation = updateItem.isDesignation;
    }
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
      workBreakdown5: item.workBreakdown5,
      workBreakdown6: item.workBreakdown6,
    }));

    return this.httpClient.post<boolean>(`${this.estimateLineItemBaseURI}/v2/estimatelineitem/records/duplicate`, {
      duplicateLineItems,
      estimateId,
    });
  }

  updateEstimateLineItemsWbs(wbsUpdaterequest: WbsUpdate): Observable<boolean> {
    return this.httpClient.post<boolean>(`${this.estimateLineItemBaseURI}/v2/estimatelineitem/records/wbsupdate`, {
      EstimateId: wbsUpdaterequest.estimateId,
      LineIds: wbsUpdaterequest.lineIds,
      WorkBreakdown1: wbsUpdaterequest.workBreakdown1,
      WorkBreakdown2: wbsUpdaterequest.workBreakdown2,
      WorkBreakdown3: wbsUpdaterequest.workBreakdown3,
      WorkBreakdown4: wbsUpdaterequest.workBreakdown4,
      WorkBreakdown5: wbsUpdaterequest.workBreakdown5,
      WorkBreakdown6: wbsUpdaterequest.workBreakdown6,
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
