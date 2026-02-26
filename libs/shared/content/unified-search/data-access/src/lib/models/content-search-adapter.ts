import { SearchParams, PagedSearchParams } from './search-params';
import { Observable } from 'rxjs';
import { PagedSearchResults } from './paged-search-results';
import { SearchFilterCategory } from './search-filter-category';
import { SearchResults } from './search-results';
import { ResultFilterCategory } from './result-filter-category';

export interface ContentSearchAdapter {
  paginationMode: 'client' | 'server';
  filterCategoriesSupported: boolean;
  keywordSearchSupported: boolean;
  resultsFilteringSupported: boolean;
  categorySearchLevel?: 'leaf' | 'all';

  runSearchQuery?: (searchParams: SearchParams) => Observable<SearchResults>;
  runPagedSearchQuery?: (pagedSearchParams: PagedSearchParams) => Observable<PagedSearchResults>;

  loadFilterCategories?: () => Observable<SearchFilterCategory[]>;
  loadFilterSubCategories?: (
    filterKey: string,
    filterValue: any,
    parentCategories: SearchFilterCategory[]
  ) => Observable<SearchFilterCategory[]>;

  loadResultFilters?: (
    searchText: string,
    categoryFilters?: SearchFilterCategory[]
  ) => Observable<Array<ResultFilterCategory>>;

  loadResultDetails?: (itemId: string) => Observable<{ id: any }[]>;
}
