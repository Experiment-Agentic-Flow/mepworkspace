import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ClassificationsResponse, SearchResponse } from '@hcworkspace/shared/content/provider/model';
import {
  DiscoveryItemResponse,
  DiscoveryResultFilterResponse,
  DiscoverySearchFilter,
  TopazMultipleItemResponse,
} from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { TOPAZ_DISCOVERY_URI } from '@hcworkspace/shared/content/provider/topaz/tokens';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class DiscoverySearchService {
  constructor(@Inject(TOPAZ_DISCOVERY_URI) private topazDiscoveryURI, private httpClient: HttpClient) {}

  componentClassifications(classification: string, pageSize: number, searchOptions: DiscoverySearchFilter) {
    const url = `${this.topazDiscoveryURI}/v3/productClassifications?classifyBy=${classification}&pageSize=${pageSize}`;
    return this.httpClient.post<ClassificationsResponse>(url, searchOptions);
  }

  search(
    pageNumber: number,
    pageSize: number,
    searchOptions: DiscoverySearchFilter
  ): Observable<SearchResponse<DiscoveryItemResponse>> {
    pageSize = pageSize > 100 ? 100 : pageSize;
    const url = `${this.topazDiscoveryURI}/v3/componentSearches?pageNumber=${pageNumber}&pageSize=${pageSize}`;
    this.escapeSpecialCharacters(searchOptions);
    return this.httpClient.post<SearchResponse<DiscoveryItemResponse>>(url, searchOptions);
  }

  getResultFilters(
    fields: Array<string>,
    searchOptions: DiscoverySearchFilter
  ): Observable<DiscoveryResultFilterResponse> {
    const url = `${this.topazDiscoveryURI}/v3/componentFilters?fields=${fields}`;
    return this.httpClient.post<DiscoveryResultFilterResponse>(url, searchOptions);
  }

  getItemDetails(itemId: string): Observable<DiscoveryItemResponse> {
    return this.httpClient.get<DiscoveryItemResponse>(`${this.topazDiscoveryURI}/v3/Components/${itemId}`);
  }

  getMultipleItemsDetails(itemIds: string[]): Observable<DiscoveryItemResponse[]> {
    return this.httpClient
      .post<TopazMultipleItemResponse>(`${this.topazDiscoveryURI}/v3/Components`, { ComponentIds: itemIds })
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

  escapeSpecialCharacters(searchOptions: DiscoverySearchFilter) {
    searchOptions?.filters?.forEach((filter) => {
      filter.values = filter.values.map((value) => value.replace(/"/g, '\\\"'));
    });
  }
}
