import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { AssembliesDataAccessConfig } from '../config/assemblies-data-access.config';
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

@Injectable({
  providedIn: 'root',
})
export class AssemblySearchService {
  constructor(private config: AssembliesDataAccessConfig, private httpClient: HttpClient, private discoverySearchService: DiscoverySearchService) {}

  assemblyClassifications(classification: string, searchOptions: AssemblySearchFilter) {
    const pageNumber = 1;
    const pageSize = 1000;
    const url = `${this.config.topazAssembliesURI}/AssemblyClassifications?classifyBy=${classification}&pageNumber=${pageNumber}&pageSize=${pageSize}`;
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
    const url = `${this.config.topazAssembliesURI}/assemblyViews?pageNumber=${pageNumber}&pageSize=${pageSize}&api-version=3`;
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
    const url = `${this.config.topazAssembliesURI}/assemblies?pageNumber=${pageNumber}&pageSize=${pageSize}&api-version=3`;
    return this.httpClient.post<SearchResponse<LengthCountAssemblyDetail>>(url, searchOptions);
  }

  searchLengthCountAssembly(assemblyId): Observable<LengthCountAssemblyDetail> {
    const url = `${this.config.topazAssembliesURI}/assemblies/${assemblyId}?api-version=3`;
    return this.httpClient.get<LengthCountAssemblyDetail>(url);
  }

  loadAssemblyComponentDetails(assembly: LengthCountAssemblyDetail): Observable<LengthCountAssemblyDetail> {
    const componentList = assembly.components.map((component) => component.componentId);
    return this.discoverySearchService.getMultipleItemsDetails(componentList).pipe(
      map((items) => {
        assembly.components = this.mapItemDetailsToAssemblyComponents(items, assembly.components);
        return assembly;
      })
    );
  }  

  getAssemblyDetails(assemblyId: string): Observable<LengthCountAssemblyDetail> {
    return this.searchLengthCountAssembly(assemblyId).pipe(
      switchMap((assembly) => {
        const componentList = assembly.components.map((component) => component.componentId);
        return this.discoverySearchService.getMultipleItemsDetails(componentList).pipe(
          map((items) => {
            assembly.components = this.mapItemDetailsToAssemblyComponents(items, assembly.components);
            return assembly;
          })
        );
      })
    );
  }

  mapItemDetailsToAssemblyComponents(disoveryItems: DiscoveryItemResponse[], components: LengthCountAssemblyComponent[]) {
    return components.map((component) => {
      return discoveryItemMapper.mapFromDiscoveryItemResponse(
        disoveryItems.find((x) => x.componentId === component.componentId),
        component
      )
    });    
  }
}
