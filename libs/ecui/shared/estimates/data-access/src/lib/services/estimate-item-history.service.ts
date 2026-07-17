import { Inject, Injectable } from '@angular/core';
import { EstimatesConfig } from '../config/estimate.config';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TrackableChangeDto } from '../models/dto/trackable-change-dto';
import { PageResponse } from '@hcworkspace/ecui/utils-common-model';
import { PaginatedRequestHandler } from '@hcworkspace/ecui/utils-common';

@Injectable({ providedIn: 'root' })
export class EstimateItemHistoryService {
  public concurrencyLimit: number = 5; // Define how many HTTP requests to run concurrently

  private headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept-Language': 'en-US',
    'X-Application': 'EstimationConstruct',
  });
  private readonly apiUriItem: string;
  constructor(
    protected client: HttpClient,
    @Inject(EstimatesConfig) public env: EstimatesConfig
  ) {
    this.apiUriItem = env.estimateItemURI;
  }

  private get getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    this.headers = this.headers.set('Accept-Language', languageId ? languageId : 'en-US');
    return this.headers;
  }

  /**
   * Fetches estimate items history, handling pagination.
   * Several concurrent requests are made to fetch all the items, up to the predefined concurrency limit.
   */
  public getItemsHistory(itemIds: string[]): Observable<TrackableChangeDto[]> {
    return PaginatedRequestHandler.fetchAllPages({
      fetchPage: (pageNumber, pageSize) => this.getItemsHistoryWithPaging(itemIds, pageNumber, pageSize),
      initialPageSize: 50,
      concurrencyLimit: this.concurrencyLimit,
    });
  }

  private getItemsHistoryWithPaging(
    itemIds: string[],
    pageNumber: number,
    pageSize: number
  ): Observable<PageResponse<TrackableChangeDto>> {
    let params = new HttpParams();
    for (const id of itemIds) {
      params = params.append('itemIds', id);
    }
    params = params.append('pageNumber', pageNumber.toString());
    params = params.append('pageSize', pageSize.toString());

    return this.client.get<PageResponse<TrackableChangeDto>>(`${this.apiUriItem}/history`, {
      headers: this.getHeaders,
      params: params,
    });
  }
}
