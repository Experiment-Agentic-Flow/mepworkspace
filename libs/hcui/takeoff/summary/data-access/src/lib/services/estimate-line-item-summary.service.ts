import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { SummaryGridLoadSuccess } from '../+state/summary.actions';
import { SummaryPartialState } from '../+state/summary.reducer';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';
import { QuoteCreateRequestModel } from '../models/quote-create-request.model';
import { SummaryNotification } from '../models/summary-notification-model';
import { SummaryRequestOptions } from '../models/summary-request-options';
import { ReplacedItemDetail } from '../models/replaced-item-detail.model';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { SortingService } from '@hcworkspace/shared/utilities/sorting';
import { GroupItem, isGroupItemsArray } from 'devextreme/common/data/custom-store';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemSummaryService {
  private rollUpKeys = ['itemId', 'sizeString', 'replacedId'];

  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
    private httpClient: HttpClient,
    private store: Store<SummaryPartialState>,
    private mepToastService : MepToastService
  ) {}

  getDataSourceConfiguration(requestOptions: SummaryRequestOptions): { store: CustomStore; dataSource: DataSource } {
    if (!requestOptions.authorizationToken) throw new Error('invalid options: authorization token not provided');
    if (!requestOptions.estimateId) throw new Error('invalid options: estimate id not provided');

    const options: Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, requestOptions),
      loadUrl: `${this.estimateLineItemBaseURI}/summary/${requestOptions.estimateId}`,
      onLoaded:(result) => this.sortSummaryGroupItems(result, requestOptions.groupKeys),
      updateUrl: `${this.estimateLineItemBaseURI}/v2/estimatelineitem/records`,
      errorHandler: (error) => this.onErrorHandler(error),
    };

    const store = createStore(options);
    const dataSource = new DataSource({
      store: store,
      reshapeOnPush: true,
      onChanged: () => this.store.dispatch(new SummaryGridLoadSuccess()),
      filter: ['estimateId', '=', requestOptions.estimateId],
    });
    return { store, dataSource };
  }

  getNotifications(estimateId: string): Observable<SummaryNotification> {
    return this.httpClient.get<SummaryNotification>(
      this.estimateLineItemBaseURI + '/summary/records/notifications?estimateID=' + estimateId
    );
  }

  getReplacedItemDetail(replacedId: string): Observable<ReplacedItemDetail> {
    return this.httpClient.get<ReplacedItemDetail>(`${this.estimateLineItemBaseURI}/ReplacedItemDetail/${replacedId}`);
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

  applyEstimateLineItemsForPriceUpdate(
    estimateId: string,
    updates: EstimateLineItemPriceUpdate[]
  ): Observable<boolean> {
    return this.httpClient.post<boolean>(`${this.estimateLineItemBaseURI}/summary/priceupdate/${estimateId}`, updates);
  }

  private onBeforeSend(method: any, options: any, requestOptions: SummaryRequestOptions): any {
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

    if (method === 'update') {
      if (options.data) {
        options.data.estimateId = requestOptions.estimateId;
      }
    }

    return options;
  }

  private onErrorHandler(error: Error) {
    this.mepToastService.error('Something went wrong. Please try again later.');
  }

  getSummary(estimateId: string) {
    return this.httpClient.get<any>(
      this.estimateLineItemBaseURI + '/summary/' + estimateId + `?rollUpKeys=${JSON.stringify([...this.rollUpKeys])}`
    );
  }

  private sortSummaryGroupItems(groupItems: GroupItem[], groupKeys: string[]) {
    if (!isGroupItemsArray(groupItems)) {
      SortingService.sortDataByMultipleProperties(groupItems, groupKeys);
    }
  }
}
