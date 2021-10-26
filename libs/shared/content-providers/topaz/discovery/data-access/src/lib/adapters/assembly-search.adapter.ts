import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
} from '@hcworkspace/shared/content-search/data-access';
import { catchError, map, tap } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/utils-common';
import { DiscoveryAssemblyDetail } from '../models/assemblies/assembly-detail.model';
import { DiscoveryAssemblySearchService } from '../services/assembly-search.service';
import { SharedContentProvidersTopazDiscoveryDataAccessModule } from '../shared-content-providers-topaz-discovery-data-access.module';

@Injectable({ providedIn: SharedContentProvidersTopazDiscoveryDataAccessModule })
export class DiscoveryAssemblySearchAdapter implements ContentSearchAdapter {
  cachedSearchResults: DiscoveryAssemblyDetail[] = [];

  constructor(private assemblySearchService: DiscoveryAssemblySearchService, private toastService: ToastService) {}

  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = false;
  keywordSearchSupported = true;

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    const result = this.assemblySearchService
      .search(pagedSearchParams.pageNumber, pagedSearchParams.pageSize, pagedSearchParams.searchTerm)
      .pipe(
        tap((response) => (this.cachedSearchResults = [...response.items])),
        map((response) => {
          const assemblySearchResults: PagedSearchResults = {
            totalCount: response.totalItems,
            data: response.items.map((assembly) => ({ ...assembly, id: assembly.assemblyId })),
          };
          return assemblySearchResults;
        }),
        catchError((error) => {
          if (error.status === 400) {
            this.toastService.error(error.error.errors[''][0]);
          }

          return throwError(error);
        })
      );

    return result;
  }
}
