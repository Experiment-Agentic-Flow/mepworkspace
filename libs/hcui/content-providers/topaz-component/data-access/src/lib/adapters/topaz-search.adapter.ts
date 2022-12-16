import { Injectable } from '@angular/core';
import { ContentSearchAdapter, SearchParams, SearchResults } from '@hcworkspace/shared/content-search/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { TopazDataFilter } from '../models/topaz-data-filter.model';
import { TopazSearchService } from '../services/topaz-search.service';
import { HcuiContentProvidersTopazComponentDataAccessModule } from '../hcui-content-providers-topaz-component-data-access.module';

@Injectable({ providedIn: HcuiContentProvidersTopazComponentDataAccessModule })
export class TopazSearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = false;
  keywordSearchSupported = true;
  resultsFilteringSupported = false;
  contentFilters = [];

  constructor(private topazSearchService: TopazSearchService) {}

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    const topazDataFilter: TopazDataFilter = { searchWords: searchParams.searchTerm, pageSize: 1000, pageNumber: 1 };
    return this.topazSearchService.search(topazDataFilter).pipe(map((results) => ({ data: results })));
  }
}
