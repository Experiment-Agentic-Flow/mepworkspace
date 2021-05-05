import { SearchParams, PagedSearchParams } from './search-params';
import { Observable } from 'rxjs';
import { PagedSearchResults } from './paged-search-results';
import { SearchResults } from './search-results';
import { SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';

export interface ContentSearchAdapter {
  paginationMode: 'client' | 'server';
  filterCategoriesSupported: boolean;

  runSearchQuery?: (searchParams: SearchParams) => Observable<SearchResults>;
  runPagedSearchQuery?: (pagedSearchParams: PagedSearchParams) => Observable<PagedSearchResults>;

  loadFilterCategories?: () => Observable<SearchFilterCategory[]>;
  loadFilterSubCategories?: (
    filterKey: string,
    filterValue: any,
    parentCategories: SearchFilterCategory[]
  ) => Observable<SearchFilterCategory[]>;
}
