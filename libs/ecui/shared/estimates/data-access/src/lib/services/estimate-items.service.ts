import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EstimatesConfig } from '../config/estimate.config';
import { EstimateItemDto } from '@hcworkspace/ecui/shared/estimates/model';
import { PageResponse } from '@hcworkspace/ecui/utils-common-model';
import { PaginatedRequestHandler } from '@hcworkspace/ecui/utils-common';

@Injectable({
  providedIn: 'root'
})
export class EstimateItemService {
  public concurrencyLimit: number = 5; // Define how many HTTP requests to run concurrently
  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US', 'X-Application': 'EstimationConstruct' });
  private readonly apiUriItem : string;
  constructor(protected client: HttpClient, @Inject(EstimatesConfig) public env: EstimatesConfig) {
    this.apiUriItem = env.estimateItemURI;
  }

  // This method "addEstimateItems" is terribly named.  It is used to submit trackablechanges
  // to the estimateItem service which will handle updating history for any type of record,
  // but it also parseds the trackable changes for estimateItem records and actually does the work of adding, updating, and deleting them  
  addEstimateItems(value: string[]): Observable<any> {
    return this.client.post<string[]>(`${this.apiUriItem}/History`, value, { headers: this.getHeaders });
  }

  canUnlinkAnnotation(estimateId: string, annotationId: string):Observable<boolean>{
    return this.client.get<boolean>(`${this.apiUriItem}/EstimateItem/EstimateItems/${estimateId}/${annotationId}`, { headers: this.getHeaders })
  }

  private get getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    this.headers = this.headers.set('Accept-Language', languageId? languageId:'en-US');
    return this.headers;
  }

  /**
   * Fetches estimate items by estimateId, handling pagination.
   * Several concurrent requests are made to fetch all the items, up to the predefined concurrency limit.
   */
  getByEstimateId(estimateId: string): Observable<EstimateItemDto[]> {
    return PaginatedRequestHandler.fetchAllPages({
      fetchPage: (pageNumber, pageSize) => this.getItemsWithPaging(estimateId, pageNumber, pageSize),
      concurrencyLimit: this.concurrencyLimit
    });
  }

  private getItemsWithPaging(estimateId: string, pageNumber: number, pageSize: number): Observable<PageResponse<EstimateItemDto>> {
    return this.client.get<PageResponse<EstimateItemDto>>(`${this.apiUriItem}/EstimateItem?estimateId=${estimateId}&pageSize=${pageSize}&pageNumber=${pageNumber}`, { headers: this.getHeaders });
  }
}
