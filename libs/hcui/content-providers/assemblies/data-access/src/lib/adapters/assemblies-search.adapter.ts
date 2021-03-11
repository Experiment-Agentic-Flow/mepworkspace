import { Injectable } from '@angular/core';
import { EMPTY, Observable, of } from 'rxjs';
import { ContentSearchAdapter, SearchParams, SearchResults } from '@hcworkspace/shared/content-search/data-access';
import { HcuiContentProvidersAssembliesDataAccessModule } from '../hcui-content-providers-assemblies-data-access.module';
import { AssembliesSearchService } from '../services/assemblies-search.service';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: HcuiContentProvidersAssembliesDataAccessModule })
export class AssembliesSearchAdapter implements ContentSearchAdapter {
  constructor(private assembliesSearchService: AssembliesSearchService) {}

  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = false;

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    return this.assembliesSearchService.search({ searchWords: searchParams.searchTerm }).pipe(
      map((assemblies) => {
        const assemblySearchResults: SearchResults = {
          data: assemblies.map((assembly) => ({ ...assembly })),
        };

        return assemblySearchResults;
      })
    );
  }
}
