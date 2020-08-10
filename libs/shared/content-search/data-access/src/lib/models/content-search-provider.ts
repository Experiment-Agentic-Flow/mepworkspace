import { SearchParams, PagedSearchParams } from './search-params';
import { Observable } from 'rxjs';
import { PagedSearchResults } from './paged-search-results';

export interface ContentSearchProvider {
  paginationMode: 'client' | 'server';
  pageSize?: number;

  filterCategoriesSupported: boolean;

  runSearchQuery?: (searchParams: SearchParams) => Observable<any[]>;
  runPagedSearchQuery?: (pagedSearchParams: PagedSearchParams) => Observable<PagedSearchResults>;
}
