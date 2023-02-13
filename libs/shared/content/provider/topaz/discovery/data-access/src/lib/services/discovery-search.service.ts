import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ClassificationsResponse, SearchResponse } from '@hcworkspace/shared/content/provider/model';
import {
  AccubidData,
  DiscoveryItemResponse,
  DiscoveryItemViewModel,
  DiscoveryResultFilterResponse,
  DiscoverySearchFilter,
  TopazMultipleItemResponse,
  TraserData,
} from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { DiscoveryDataAccessConfig } from '../config/discovery-data-access.config';

@Injectable({
  providedIn: 'root',
})
export class DiscoverySearchService {
  constructor(private config: DiscoveryDataAccessConfig, private httpClient: HttpClient) {}

  componentClassifications(classification: string, searchOptions: DiscoverySearchFilter) {
    const url = `${this.config.topazDiscoveryURI}/productClassifications?classifyBy=${classification}`;
    return this.httpClient.post<ClassificationsResponse>(url, searchOptions);
  }

  search(
    pageNumber: number,
    pageSize: number,
    searchOptions: DiscoverySearchFilter
  ): Observable<SearchResponse<DiscoveryItemResponse>> {
    pageSize = pageSize > 100 ? 100 : pageSize;
    const url = `${this.config.topazDiscoveryURI}/componentSearches?pageNumber=${pageNumber}&pageSize=${pageSize}`;
    return this.httpClient.post<SearchResponse<DiscoveryItemResponse>>(url, searchOptions);
  }

  getResultFilters(
    fields: Array<string>,
    searchOptions: DiscoverySearchFilter
  ): Observable<DiscoveryResultFilterResponse> {
    const url = `${this.config.topazDiscoveryURI}/componentFilters?fields=${fields}`;
    return this.httpClient.post<DiscoveryResultFilterResponse>(url, searchOptions);
  }

  getItemDetails(itemId: string): Observable<DiscoveryItemResponse> {
    return this.httpClient.get<DiscoveryItemResponse>(`${this.config.topazDiscoveryURI}/Components/${itemId}`);
  }

  getMultipleItemsDetails(itemIds: string[]) {
    return this.httpClient
      .post<TopazMultipleItemResponse>(`${this.config.topazDiscoveryURI}/Components`, { ComponentIds: itemIds })
      .pipe(map((multiItemResponse) => multiItemResponse.items));
  }

  // HON-5341/HON-5949 Convert pricePerUnit value like "1.0000" to "1" but don't modify value like "1.2"
  formatPricePerUnit(pricePerUnit: string): string {
    const converted = Number(pricePerUnit);
    return Number.isNaN(converted) ? pricePerUnit : converted.toString();
  }

  // We have seen some items returned from Topaz with componentName all caps string "NULL"
  determineSize(componentName: string): string {
    return componentName && componentName !== 'NULL' ? componentName : 'No Size';
  }

  // TODO: Seems to be relic from Topaz V1/V2, can likely go away but need to confirm
  getValueAsTranslatedString(value: any): string {
    if (!value || typeof value === 'string') {
      return value;
    } else {
      return value.master || value.en || '';
    }
  }
}
