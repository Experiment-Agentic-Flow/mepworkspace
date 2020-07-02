import { SearchParams, PagedSearchParams } from './search-params';
import { Observable } from 'rxjs';

export interface ContentSearchProvider {
  runSearchQuery(searchParams: SearchParams): Observable<any[]>;
  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<any[]>;
}
