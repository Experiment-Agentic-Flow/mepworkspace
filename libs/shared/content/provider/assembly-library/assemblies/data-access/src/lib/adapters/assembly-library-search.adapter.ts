import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
} from '@hcworkspace/shared/content-search/data-access';
import { catchError, map, tap } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { SharedContentProviderAssemblyLibraryAssembliesDataAccessModule } from '../shared-content-provider-assembly-library-assemblies-data-access.module';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({ providedIn: SharedContentProviderAssemblyLibraryAssembliesDataAccessModule })
export class AssemblyLibrarySearchAdapter implements ContentSearchAdapter {
  cachedLengthCountSearchResults: LengthCountAssemblyDetail[] = [];

  constructor(
    private assemblyLibrarySearchService: AssemblyLibrarySearchService,
    private toastService: ToastService,
    private translocoService: TranslocoService
    ) {}

  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = false;
  keywordSearchSupported = true;
  resultsFilteringSupported = false;

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
      const result = this.assemblyLibrarySearchService
      .getAssembliesByKeywordSearch(pagedSearchParams.pageSize, pagedSearchParams.searchTerm)
      .pipe(
        tap((response) => (this.cachedLengthCountSearchResults = [...response.items])),
        map((response) => {
          const assemblyLibrarySearchResults: PagedSearchResults = {
            totalCount: response.totalItems,
            data: response.items.map((assembly) => ({ ...assembly, id: assembly.assemblyId })),
          };

          return assemblyLibrarySearchResults;
        }),
        catchError((error) => {
          if (error.status === 400) {
            this.toastService.error(error.error.errors[''][0]);
          }

          this.toastService.error('', 'toastError', 5000, [
            this.translocoService.translate('takeoff.assemblyLibraryUnavailable'),
          ]);

          return throwError(error);
        })
      );

      return result;
  }
}
