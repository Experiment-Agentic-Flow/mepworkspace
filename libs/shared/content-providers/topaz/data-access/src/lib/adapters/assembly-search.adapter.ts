import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
} from '@hcworkspace/shared/content-search/data-access';
import { map, tap } from 'rxjs/operators';
import { AssemblyDetail } from '../models/assemblies/assembly-detail.model';
import { SharedContentProvidersTopazDataAccessModule } from '../shared-content-providers-topaz-data-access.module';
import { AssemblySearchService } from '../services/assembly-search.service';

@Injectable({ providedIn: SharedContentProvidersTopazDataAccessModule })
export class AssemblySearchAdapter implements ContentSearchAdapter {
  cachedSearchResults: AssemblyDetail[] = [];

  constructor(private assemblySearchService: AssemblySearchService) {}

  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = false;

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    const result = this.assemblySearchService.search(pagedSearchParams.pageNumber, pagedSearchParams.pageSize, pagedSearchParams.searchTerm).pipe(
      tap((response) => this.cachedSearchResults.push(...response.items)),
      map((response) => {
        const assemblySearchResults: PagedSearchResults = {
          totalCount: response.totalItems,
          data: response.items.map((assembly) => ({ ...assembly, id: assembly.assemblyId })),
        };
        return assemblySearchResults;
      })
    );

    return result;
  }
}
