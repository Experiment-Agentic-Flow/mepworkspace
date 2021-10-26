import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpUrlEncodingCodec } from '@angular/common/http';
import { DiscoveryDataAccessConfig } from '../config/discovery-data-access.config';
import { DiscoveryAssemblyDetail } from '../models/assemblies/assembly-detail.model';
import { DiscoverySearchResponse } from '../models/assemblies/search-response.model';

@Injectable({
  providedIn: 'root',
})
export class DiscoveryAssemblySearchService {
  private headers = { headers: { 'No-Toast-On-Error': 'true' } };
  constructor(private config: DiscoveryDataAccessConfig, private httpClient: HttpClient) {}

  search(
    pageNumber: number,
    pageSize: number,
    searchWord: string
  ): Observable<DiscoverySearchResponse<DiscoveryAssemblyDetail>> {
    // API restrictions:
    // Max 50 results per page.
    // Must not contain any of the below special characters
    pageSize = pageSize > 50 ? 50 : pageSize;
    const sanitizedSearchText = new HttpUrlEncodingCodec().encodeValue(searchWord.replace(/[\['"*<>|;:=^,\]]+/g, ''));

    const url = `${this.config.topazAssemblyCloudURI}/assembly/StaticAssemblies?pageNumber=${pageNumber}&pageSize=${pageSize}&searchText=${sanitizedSearchText}&api-version=3`;
    return this.httpClient.get<DiscoverySearchResponse<DiscoveryAssemblyDetail>>(url, this.headers);
  }

  searchAssembly(assemblyId): Observable<DiscoveryAssemblyDetail> {
    const url = `${this.config.topazAssemblyCloudURI}/assembly/StaticAssemblies/${assemblyId}?api-version=3`;
    return this.httpClient.get<DiscoveryAssemblyDetail>(url);
  }
}
