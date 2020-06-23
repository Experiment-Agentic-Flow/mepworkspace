import { SearchParams } from './search-params';
import { Observable } from 'rxjs';

export interface ContentSearchProvider {
  pageSize?: number;
  runSearchQuery(searchParams: SearchParams): Observable<any[]>;
}
