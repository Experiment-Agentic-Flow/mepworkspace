import { DiscoverySearchAdapter } from '@hcworkspace/shared/estimating/content/topaz/data-access';
import { DiscoveryItem } from '@hcworkspace/shared/estimating/content/topaz/model';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
  ResultFilterCategory,
  SearchFilterCategory,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/content/item-library/api';
import { map, Observable, switchMap } from 'rxjs';

export class TrimbleLibrarySearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = true;
  keywordSearchSupported = true;
  resultsFilteringSupported = true;

  constructor(
    private discoverySearchAdapter: DiscoverySearchAdapter,
    private trimbleContentExplorerApi: TrimbleContentExplorerApi
  ) {}

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    let discoverySearchResults = this.discoverySearchAdapter.runPagedSearchQuery(pagedSearchParams);

    return discoverySearchResults.pipe(
      map((response) => response ?? ({ totalCount: 0, data: [] } as PagedSearchResults)),
      switchMap((response: PagedSearchResults) => {
        return this.trimbleContentExplorerApi
          .updateDiscoveryItemsWithCustomProperties(
            response.data as DiscoveryItem[],
            this.discoverySearchAdapter.laborUnits
          )
          .catch(() => {
            throw new Error('Error updating discovery items with custom properties');
          })
          .then((result) => {
            response.data = result;
            return response;
          });
      })
    );
  }

  loadResultFilters(
    searchText: string,
    categoryFilters?: SearchFilterCategory[]
  ): Observable<Array<ResultFilterCategory>> {
    return this.discoverySearchAdapter.loadResultFilters(searchText, categoryFilters);
  }

  loadFilterCategories(): Observable<SearchFilterCategory[]> {
    return this.discoverySearchAdapter.loadFilterCategories();
  }

  loadFilterSubCategories(
    categoryKey: string,
    categoryValue: any,
    parentCategories: SearchFilterCategory[]
  ): Observable<SearchFilterCategory[]> {
    return this.discoverySearchAdapter.loadFilterSubCategories(categoryKey, categoryValue, parentCategories);
  }
}
