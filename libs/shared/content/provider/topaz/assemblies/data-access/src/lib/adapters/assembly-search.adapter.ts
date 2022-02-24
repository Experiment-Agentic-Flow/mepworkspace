import { withLatestFrom } from 'rxjs/operators';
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
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { mockedAssemblies } from '../mockedAssemblies'

@Injectable({ providedIn: SharedContentProviderTopazAssembliesDataAccessModule })
export class AssemblySearchAdapter implements ContentSearchAdapter {
  cachedSearchResults: AssemblyDetail[] = [];

  constructor(private assemblySearchService: AssemblySearchService, private toastService: ToastService, private licenseFacade: LicenseFacade) {}

  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = false;
  keywordSearchSupported = true;

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    const result = this.assemblySearchService
      .search(pagedSearchParams.pageNumber, pagedSearchParams.pageSize, pagedSearchParams.searchTerm)
      .pipe(
        withLatestFrom(this.licenseFacade.featureLengthCountAssemblies$),
        tap(([response, _]) => (this.cachedSearchResults = [...response.items])),
        map(([response, isLengthCountFeatureEnabled]) => {
          const assemblySearchResults: PagedSearchResults = {
            totalCount: response.totalItems,
            data: response.items.map((assembly) => ({ ...assembly, id: assembly.assemblyId })),
          };

          if(isLengthCountFeatureEnabled) {
            const mockedAssembliesSerialized = JSON.stringify(mockedAssemblies);
            const mockedAssembliesDeserialized: AssemblyDetail[] = [];
            Object.assign(mockedAssembliesDeserialized, JSON.parse(mockedAssembliesSerialized));
            assemblySearchResults.totalCount = assemblySearchResults.totalCount + mockedAssembliesDeserialized.length;
            const resultsToBeMerged = mockedAssembliesDeserialized.map((assembly) => ({ ...assembly, id: assembly.assemblyId }));
            assemblySearchResults.data = assemblySearchResults.data.concat(resultsToBeMerged);

            this.cachedSearchResults = [...this.cachedSearchResults, ...mockedAssembliesDeserialized];
          }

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
