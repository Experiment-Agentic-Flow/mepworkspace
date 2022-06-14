import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
} from '@hcworkspace/shared/content-search/data-access';
import { catchError, map, tap } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/utils-common';
import { AssemblyDetail, LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { SharedContentProviderAssemblyLibraryAssembliesDataAccessModule } from '../shared-content-provider-assembly-library-assemblies-data-access.module';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

@Injectable({ providedIn: SharedContentProviderAssemblyLibraryAssembliesDataAccessModule })
export class AssemblyLibrarySearchAdapter implements ContentSearchAdapter {
  isLengthCountAssembliesEnabled = false;
  cachedSearchResults: AssemblyDetail[] = [];
  cachedLengthCountSearchResults: LengthCountAssemblyDetail[] = [];

  constructor(private assemblyLibrarySearchService: AssemblyLibrarySearchService, private toastService: ToastService, private licenseFacade: LicenseFacade) {
    this.licenseFacade.featureLengthCountAssemblies$.subscribe(isLengthCountAssembliesEnabled => this.isLengthCountAssembliesEnabled = isLengthCountAssembliesEnabled);
  }

  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = false;
  keywordSearchSupported = true;

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    if(this.isLengthCountAssembliesEnabled) {
      const result = this.assemblyLibrarySearchService
      .searchLengthCountAssemblies(pagedSearchParams.pageNumber, pagedSearchParams.pageSize, pagedSearchParams.searchTerm)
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

          return throwError(error);
        })
      );

      return result;
    }

    const result = this.assemblyLibrarySearchService
      .searchAssemblies(pagedSearchParams.pageNumber, pagedSearchParams.pageSize, pagedSearchParams.searchTerm)
      .pipe(
        tap((response) => (this.cachedSearchResults = [...response.items])),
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

          return throwError(error);
        })
      );

    return result;
  }
}
