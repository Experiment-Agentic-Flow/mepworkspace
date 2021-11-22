import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
} from '@hcworkspace/shared/content-search/data-access';
import { catchError, map, tap } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/utils-common';
import { AssemblyDetail } from '../models/assembly-detail.model';
import { AssemblySearchService } from '../services/assembly-search.service';
import { SharedContentProviderTopazAssembliesDataAccessModule } from '../shared-content-provider-topaz-assemblies-data-access.module';

@Injectable({ providedIn: SharedContentProviderTopazAssembliesDataAccessModule })
export class AssemblySearchAdapter implements ContentSearchAdapter {
  cachedSearchResults: AssemblyDetail[] = [];

  constructor(private assemblySearchService: AssemblySearchService, private toastService: ToastService) {}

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
