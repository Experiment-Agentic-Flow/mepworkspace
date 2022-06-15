import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { HttpUrlEncodingCodec } from '@angular/common/http';
import { AssemblyLibraryDataAccessConfig } from '../config/assembly-library-data-access.config';
import { AssemblyDetail, SearchResponse, LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
@Injectable({
  providedIn: 'root',
})
export class AssemblyLibrarySearchService {
  constructor(private config: AssemblyLibraryDataAccessConfig, private httpClient: HttpClient) {}

  searchLengthCountAssemblies(
    pageNumber: number,
    pageSize: number,
    searchWord: string
  ): Observable<SearchResponse<LengthCountAssemblyDetail>> {

    return of({
      pageNumber: 1,
      pageSize: 4,
      sort: [],
      itemCount: 4,
      totalPages: 1,
      totalItems: 4,
      items: [
        {
          assemblyId: "01020002-0200-0500-0001-000404070602",        
          name: "3\" EMT Strut Clamp to Strut on Concrete",
          assemblyType: "",
          components: []
        },
        {
          assemblyId: "01020002-0200-0500-0001-000404070607",
          name: "1\" RMC Strut Clamp to Strut on Concrete",
          assemblyType: "",       
          components: []
        },
        {
          assemblyId:"01020002-0200-0500-0001-000404070604",
          name: "4\" EMT Strut Clamp to Strut on Concrete",
          assemblyType: "",
          components: []
        },
        {
          assemblyId: "01020002-0200-0500-0001-000404070507",
          name: "1\" EMT Strut Clamp to Strut on Concrete",
          assemblyType: "",
          components: []
        }
      ]
    });
  }

  searchLengthCountAssembly(assemblyId): Observable<LengthCountAssemblyDetail> {
    const url = `${this.config.assemblyLibraryAssembliesURI}/assemblies/${assemblyId}?api-version=3`;
    return this.httpClient.get<LengthCountAssemblyDetail>(url);
  }
}
