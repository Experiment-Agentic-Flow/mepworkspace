import { SearchParams, PagedSearchParams } from './search-params';
import { Observable } from 'rxjs';
import { PagedSearchResults } from './paged-search-results';
import { SearchFilterCategory } from './search-filter-category';

export interface ContentSearchProvider {
  paginationMode: 'client' | 'server';
  pageSize?: number;

  filterCategoriesSupported: boolean;

  runSearchQuery?: (searchParams: SearchParams) => Observable<any[]>;
  runPagedSearchQuery?: (pagedSearchParams: PagedSearchParams) => Observable<PagedSearchResults>;

  loadFilterCategories?: () => Observable<SearchFilterCategory[]>;
  loadFilterSubCategories?: (filterKey: string, filterValue: any, parentCategories: SearchFilterCategory[]) => Observable<SearchFilterCategory[]>;
}
