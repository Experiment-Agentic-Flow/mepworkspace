import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpUrlEncodingCodec } from '@angular/common/http';
import { AssembliesDataAccessConfig } from '../config/assemblies-data-access.config';
import { AssemblyDetail } from '../models/assembly-detail.model';
import { SearchResponse } from '../models/search-response.model';

@Injectable({
  providedIn: 'root',
})
export class AssemblySearchService {
  constructor(private config: AssembliesDataAccessConfig, private httpClient: HttpClient) {}

  search(
    isLengthCountAssembliesEnabled: boolean,
    pageNumber: number,
    pageSize: number,
    searchWord: string
  ): Observable<SearchResponse<AssemblyDetail>> {
    // API restrictions:
    // Max 50 results per page.
    // Must not contain any of the below special characters
    pageSize = pageSize > 50 ? 50 : pageSize;
    const sanitizedSearchText = new HttpUrlEncodingCodec().encodeValue(searchWord.replace(/[\['"*<>|;:=^,\]]+/g, ''));

    if(!isLengthCountAssembliesEnabled) {
      const url = `${this.config.topazAssemblyURI}/StaticAssemblies?pageNumber=${pageNumber}&pageSize=${pageSize}&searchText=${sanitizedSearchText}&api-version=3`;
      return this.httpClient.get<SearchResponse<AssemblyDetail>>(url);
    }
    const url = `${this.config.topazAssembliesURI}/assemblies?pageNumber=${pageNumber}&pageSize=${pageSize}&api-version=3`;
    const assemblySearch = {
      filters: [ {
        property: "TradeDiscipline",
        values: ["electrical"]
      }
    ],
      search: {
        mode: "end",
        text: sanitizedSearchText
      }
    };
    return this.httpClient.post<SearchResponse<AssemblyDetail>>(url, assemblySearch);
  }

  searchAssembly(assemblyId): Observable<AssemblyDetail> {
    const url = `${this.config.topazAssemblyURI}/StaticAssemblies/${assemblyId}?api-version=3`;
    return this.httpClient.get<AssemblyDetail>(url);
  }
}
