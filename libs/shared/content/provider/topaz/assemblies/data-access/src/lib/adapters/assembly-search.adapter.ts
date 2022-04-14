import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
} from '@hcworkspace/shared/content-search/data-access';
import { catchError, map, tap } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/utils-common';
import { AssemblyDetail } from '../models/assembly-detail.model';
import { LengthCountAssemblyDetail } from '../models/length-count-assembly-detail.model';
import { AssemblySearchService } from '../services/assembly-search.service';
import { SharedContentProviderTopazAssembliesDataAccessModule } from '../shared-content-provider-topaz-assemblies-data-access.module';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { mockedAssemblies } from '../mockedAssemblies'

@Injectable({ providedIn: SharedContentProviderTopazAssembliesDataAccessModule })
export class AssemblySearchAdapter implements ContentSearchAdapter {
  isLengthCountAssembliesEnabled: boolean;
  cachedSearchResults: AssemblyDetail[] = [];
  cachedLengthCountSearchResults: LengthCountAssemblyDetail[] = [];

  constructor(private assemblySearchService: AssemblySearchService, private toastService: ToastService, private licenseFacade: LicenseFacade) {
    this.licenseFacade.featureLengthCountAssemblies$.subscribe(isLengthCountAssembliesEnabled => this.isLengthCountAssembliesEnabled = isLengthCountAssembliesEnabled);
  }

  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = false;
  keywordSearchSupported = true;

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {

    if(this.isLengthCountAssembliesEnabled && pagedSearchParams.searchTerm.toLowerCase() === "mocked") {
      const assemblySearchResults: PagedSearchResults = {
        totalCount: 0,
        data: [],
      };

      const mockedAssembliesSerialized = JSON.stringify(mockedAssemblies);
      const mockedAssembliesDeserialized: LengthCountAssemblyDetail[] = [];
      Object.assign(mockedAssembliesDeserialized, JSON.parse(mockedAssembliesSerialized));
      assemblySearchResults.totalCount = mockedAssembliesDeserialized.length;
      const resultsToBeMerged = mockedAssembliesDeserialized.map((assembly) => ({ ...assembly, id: assembly.assemblyId }));
      assemblySearchResults.data = assemblySearchResults.data.concat(resultsToBeMerged);

      this.cachedLengthCountSearchResults = [...this.cachedLengthCountSearchResults, ...mockedAssembliesDeserialized];

      return of(assemblySearchResults);
    }

    const result = this.assemblySearchService
      .search(this.isLengthCountAssembliesEnabled, pagedSearchParams.pageNumber, pagedSearchParams.pageSize, pagedSearchParams.searchTerm)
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
