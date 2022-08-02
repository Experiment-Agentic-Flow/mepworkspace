import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpUrlEncodingCodec } from '@angular/common/http';
import { AssembliesDataAccessConfig } from '../config/assemblies-data-access.config';
import { AssemblyDetail, SearchResponse, LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
@Injectable({
  providedIn: 'root',
})
export class AssemblySearchService {
  constructor(private config: AssembliesDataAccessConfig, private httpClient: HttpClient) {}

  searchLengthCountAssemblies(
    pageNumber: number,
    pageSize: number,
    searchWord: string
  ): Observable<SearchResponse<LengthCountAssemblyDetail>> {
    // API restrictions:
    // Max 50 results per page.
    pageSize = pageSize > 50 ? 50 : pageSize;
    const url = `${this.config.topazAssembliesURI}/assemblies?pageNumber=${pageNumber}&pageSize=${pageSize}&api-version=3`;
    const assemblySearch = {
      filters: [ {
        property: "TradeDiscipline",
        values: ["electrical"]
      }
    ],
      search: {
        mode: "end",
        text: searchWord
      }
    };
    return this.httpClient.post<SearchResponse<LengthCountAssemblyDetail>>(url, assemblySearch);
  }

  searchLengthCountAssembly(assemblyId): Observable<LengthCountAssemblyDetail> {
    const url = `${this.config.topazAssembliesURI}/assemblies/${assemblyId}?api-version=3`;
    return this.httpClient.get<LengthCountAssemblyDetail>(url);
  }
}
