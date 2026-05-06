import { HttpClient } from '@angular/common/http';
import { Inject, Injectable, Signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { Observable } from 'rxjs';
import { map, take, tap } from 'rxjs/operators';
import { SummaryGridLoadSuccess } from '../+state/summary.actions';
import { SummaryPartialState } from '../+state/summary.reducer';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';
import { QuoteCreateRequestModel } from '../models/quote-create-request.model';
import { SummaryNotification } from '../models/summary-notification-model';
import { SummaryRequestOptions } from '../models/summary-request-options';
import { ReplacedItemDetail } from '../models/replaced-item-detail.model';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemSummaryService {
  private rollUpKeys = ['itemId', 'sizeString', 'replacedId'];

  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
    private httpClient: HttpClient,
    private store: Store<SummaryPartialState>,
    private mepToastService: MepToastService,
    private authenticateApi: AuthenticateApi
  ) {}

  getDataSourceConfiguration(requestOptions: SummaryRequestOptions): { store: CustomStore; dataSource: DataSource } {
    if (!requestOptions.authorizationToken) throw new Error('invalid options: authorization token not provided');
    if (!requestOptions.estimateId) throw new Error('invalid options: estimate id not provided');

    var dataSource: DataSource;
    const options: Options = {
      key: 'id',
      onBeforeSend: async (method: any, options: any) => {
        options.headers = {
          Authorization: `Bearer ${requestOptions.authorizationToken}`,
        };
        options.cache = true;

        if (method === 'load') {
          options.url = `${options.url}?rollUpKeys=${JSON.stringify([
            ...this.rollUpKeys,
            ...(requestOptions.groupKeys || []),
          ])}`;
        }

        if (method === 'update' && options.data?.values) {
          options.data.estimateId = requestOptions.estimateId;

          const parsed = JSON.parse(options.data.values);

          const propertyName = Object.keys(parsed)[0];
          switch (propertyName) {
            case 'netPrice':
            case 'labor':
            case 'discountMultiplier':
            case 'supplier':
              this.updateRequestWithComponentIdentifiers(dataSource, options);
              break;
          }
        }
      },
      loadUrl: `${this.estimateLineItemBaseURI}/summary/${requestOptions.estimateId}`,
      updateUrl: `${this.estimateLineItemBaseURI}/v2/estimatelineitem/records`,
      errorHandler: (error) => this.onErrorHandler(error),
    };

    var customStore = createStore(options);
    dataSource = new DataSource({
      store: customStore,
      reshapeOnPush: true,
      onChanged: (e) => this.store.dispatch(new SummaryGridLoadSuccess()),
      filter: ['estimateId', '=', requestOptions.estimateId],
    });
    return { store: customStore, dataSource };
  }

  getSummaryDataSource(estimateId: string, groupKeys: Signal<string[]>): DataSource {
    if (!estimateId)
      throw new Error('Invalid options provided: estimate id was not provided!');

    let errorHandler: (error) => void;
    const options: Options = {
      key: 'id',
      onBeforeSend: async (method: any, options: any) => {
        options.cache = true;

        if (method === 'load' && groupKeys().length > 0) {
          options.url = `${options.url}?${groupKeys().map(key => `rollUpKeys=${encodeURIComponent(key)}`).join('&')}`;
        }

        if (method === 'update' && options.data?.values) {
          options.data.estimateId = estimateId;

          const parsed = JSON.parse(options.data.values);

          const propertyName = Object.keys(parsed)[0];
          switch (propertyName) {
            case 'netPrice':
            case 'labor':
            case 'discountMultiplier':
            case 'supplier':
              this.updateRequestWithComponentIdentifiers(dataSource, options);
              break;
          }
        }

        errorHandler = (error) => this.onErrorHandler(error);
        return options.headers = { Authorization: `Bearer ${this.authenticateApi.accessToken()}` };
      },
      loadUrl: `${this.estimateLineItemBaseURI}/v1/${estimateId}/view/summary`,
      updateUrl: `${this.estimateLineItemBaseURI}/v2/estimatelineitem/records`,
      errorHandler: (error) => errorHandler(error),
    };

    const store = createStore(options);

    var dataSource = new DataSource({
      store: store,
      onChanged: () => this.store.dispatch(new SummaryGridLoadSuccess()),
      reshapeOnPush: true,
    });

    return dataSource;
  }

  private updateRequestWithComponentIdentifiers(dataSource: DataSource<any, any>, options: any) {
    // Find the item in the current data source that matches the composite key sent in the update request125
    let updateItem;
    const itemsStack = [...dataSource.items()];
    while (itemsStack.length > 0) {
      const item = itemsStack.pop();

      if (this.isGroupData(item)) {
        itemsStack.push(...(item.items || []));
      } else {
        const rowKey = item.id;
        const updateKey = JSON.parse(options.data.key);
        if (
          updateKey.length === rowKey.length &&
          updateKey.every((updateKeyEntry, index) => updateKeyEntry === rowKey[index])
        ) {
          updateItem = item;
          break;
        }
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

  private isGroupData(obj: any) {
    return obj && obj.hasOwnProperty('items');
  }

  getNotifications(estimateId: string): Observable<SummaryNotification> {
    return this.httpClient.get<SummaryNotification>(
      this.estimateLineItemBaseURI + '/summary/records/notifications?estimateID=' + estimateId
    );
  }

  getReplacedItemDetail(estimateId: string, replacedId: string): Observable<ReplacedItemDetail> {
    return this.httpClient.get<ReplacedItemDetail>(`${this.estimateLineItemBaseURI}/v1/${estimateId}/components/replacement/${replacedId}`);
  }

  quoteExists(estimateId: string, quoteName: string): Observable<boolean> {
    return this.httpClient
      .get<boolean>(
        this.estimateLineItemBaseURI +
          '/quote/records/quoteExists?estimateID=' +
          estimateId +
          '&quoteName=' +
          encodeURIComponent(quoteName)
      )
      .pipe(map((quoteExists) => quoteExists));
  }

  createAndSendQuote(quoteCreateRequest: QuoteCreateRequestModel): Observable<string> {
    return this.httpClient.post<string>(this.estimateLineItemBaseURI + '/quote/records', quoteCreateRequest);
  }

  getEstimateLineItemsForPriceUpdate(
    estimateId: string,
    catalogs: string[]
  ): Observable<EstimateLineItemPriceUpdate[]> {
    return this.httpClient.get<EstimateLineItemPriceUpdate[]>(
      `${this.estimateLineItemBaseURI}/summary/priceupdate?estimateID=${estimateId}&catalogs=${JSON.stringify(
        catalogs
      )}`
    );
  }

  private onErrorHandler(error: Error) {
    this.mepToastService.error('Something went wrong. Please try again later.');
  }

  getSummary(estimateId: string) {
    return this.httpClient.get<any>(
      this.estimateLineItemBaseURI +
        '/summary/' +
        estimateId +
        `?rollUpKeys=${JSON.stringify([...this.rollUpKeys])}` +
        `&sort=[{"selector":"isDesignation","desc":true}]`
    );
  }
}
