import { AltItemsService } from '../services/alt-items.service';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
  ResultFilterCategory,
  SearchFilterCategory,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
export class AltItemsAdapter implements ContentSearchAdapter {
  constructor(private altItemsService: AltItemsService) {}

  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = true;
  keywordSearchSupported = true;
  resultsFilteringSupported = true;

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    const result = this.altItemsService.search(pagedSearchParams.pageNumber, pagedSearchParams.pageSize).pipe(
      map((response) => {
        const altItemsResults: PagedSearchResults = {
          totalCount: response.totalItems,
          data: response.items.map((item) => ({ ...item })),
        };

        return altItemsResults;
      })
    );

    return result;
  }

  loadFilterCategories(): Observable<SearchFilterCategory[]> {
    return this.altItemsService.getDrillDownFilterData();
  }

  loadResultFilters(
    searchText: string,
    categoryFilters?: SearchFilterCategory[]
  ): Observable<Array<ResultFilterCategory>> {
    return this.altItemsService.getResultFilterData();
  }

  loadFilterSubCategories(
    categoryKey: string,
    categoryValue: any,
    parentCategories: SearchFilterCategory[]
  ): Observable<any[]> {
    return this.altItemsService.getSubCategoriesFilterData(categoryKey, parentCategories);
  }
}
