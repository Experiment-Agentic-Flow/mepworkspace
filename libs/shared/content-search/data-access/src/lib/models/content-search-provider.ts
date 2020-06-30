import { SearchParams } from './search-params';
import { Observable } from 'rxjs';

export interface ContentSearchProvider {
  runSearchQuery(searchParams: SearchParams): Observable<any[]>;
}
