import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import {
  SearchResponse,
  LengthCountAssemblyDetail,
  ClassificationsResponse,
  LengthCountAssemblyComponent,
} from '@hcworkspace/shared/content/provider/model';
import {
  AssemblyPropertyFilter,
  AssemblySearchFilter,
} from '@hcworkspace/shared/content/provider/topaz/assemblies/model';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { TOPAZ_ASSEMBLIES_URI } from '@hcworkspace/shared/content/provider/topaz/tokens'

@Injectable({
  providedIn: 'root',
})
export class AssemblySearchService {
  constructor(@Inject(TOPAZ_ASSEMBLIES_URI) private topazAssembliesURI, private httpClient: HttpClient, private discoverySearchService: DiscoverySearchService) {}

  assemblyClassifications(classification: string, searchOptions: AssemblySearchFilter) {
    const pageNumber = 1;
    const pageSize = 1000;
    const url = `${this.topazAssembliesURI}/AssemblyClassifications?classifyBy=${classification}&pageNumber=${pageNumber}&pageSize=${pageSize}&api-version=3`;
    return this.httpClient.post<ClassificationsResponse>(url, searchOptions);
  }

  assemblyViews(
    pageNumber: number,
    pageSize: number,
    filters: AssemblyPropertyFilter[]
  ): Observable<SearchResponse<LengthCountAssemblyDetail>> {
    // API restrictions:
    // Max 50 results per page.
    pageSize = pageSize > 50 ? 50 : pageSize;
    const url = `${this.topazAssembliesURI}/assemblyViews?pageNumber=${pageNumber}&pageSize=${pageSize}&api-version=3`;
    return this.httpClient.post<SearchResponse<LengthCountAssemblyDetail>>(url, { filters });
  }

  searchLengthCountAssemblies(
    pageNumber: number,
    pageSize: number,
    searchOptions: AssemblySearchFilter
  ): Observable<SearchResponse<LengthCountAssemblyDetail>> {
    // API restrictions:
    // Max 50 results per page.
    pageSize = pageSize > 50 ? 50 : pageSize;
    const url = `${this.topazAssembliesURI}/assemblies?pageNumber=${pageNumber}&pageSize=${pageSize}&api-version=3`;

    return this.httpClient.post<SearchResponse<LengthCountAssemblyDetail> | null>(url, searchOptions).pipe(
      map((response) => {
        const searchResponse: SearchResponse<LengthCountAssemblyDetail> = {
          pageNumber: pageNumber,
          pageSize: pageSize,
          sort: response ? response.sort : [],
          itemCount: response ? response.itemCount : 0,
          totalPages: response ? response.totalPages : 0,
          totalItems: response ? response.totalItems : 0,
          items: response ? response.items : [],
        };

        return searchResponse;
      })
    );
  }

  searchLengthCountAssembly(assemblyId): Observable<LengthCountAssemblyDetail> {
    const url = `${this.topazAssembliesURI}/assemblies/${assemblyId}?api-version=3`;
    return this.httpClient.get<LengthCountAssemblyDetail>(url);
  }

  getAssemblyDetails(assemblyId): Observable<any> {
    return this.searchLengthCountAssembly(assemblyId).pipe(
      switchMap((assembly) => {
        return this.loadAssemblyComponentDetails(assembly);
      })
    );
  }

  // given an assembly, reload it components as discoveryItems and remap
  loadAssemblyComponentDetails(assembly: LengthCountAssemblyDetail): Observable<LengthCountAssemblyDetail> {
    const componentList = assembly.components.map((component) => component.componentId);
    return this.discoverySearchService.getMultipleItemsDetails(componentList).pipe(
      map((items) => {
        assembly.components = this.mapItemDetailsToAssemblyComponents(items, assembly.components);
        return assembly;
      })
    );
  }

  mapItemDetailsToAssemblyComponents(
    disoveryItems: DiscoveryItemResponse[],
    components: LengthCountAssemblyComponent[]) {
    return components.map((component) => {
      return discoveryItemMapper.mapFromDiscoveryItemResponse(
        disoveryItems.find((x) => x.componentId === component.componentId),
        component
      )
    });
  }
}
