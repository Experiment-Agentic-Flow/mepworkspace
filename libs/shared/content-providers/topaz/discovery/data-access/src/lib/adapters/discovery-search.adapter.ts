import { Injectable } from '@angular/core';
import { ContentSearchAdapter, SearchParams, SearchResults } from '@hcworkspace/shared/content-search/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { DiscoveryDataFilter } from '../models/discovery-data-filter.model';
import { DiscoverySearchService } from '../services/discovery-search.service';
import { SharedContentProvidersTopazDiscoveryDataAccessModule } from '../shared-content-providers-topaz-discovery-data-access.module';

@Injectable({ providedIn: SharedContentProvidersTopazDiscoveryDataAccessModule })
export class DiscoverySearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = false;
  keywordSearchSupported = true;

  constructor(private discoverySearchService: DiscoverySearchService) {}

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
     const discoveryDataFilter: DiscoveryDataFilter = {
      searchWords: searchParams.searchTerm,
      pageSize: 100,
      pageNumber: 1,
      continent: 'NA',
      sort: [{ property: 'name', direction: 0 }],
    };
    return this.discoverySearchService.search(discoveryDataFilter).pipe(map((results) => ({ data: results })));
  }
}