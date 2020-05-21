import { Observable } from 'rxjs';
import { ContentSearchFilter } from './content-search-filter';
import { FilterSelection } from './filter-selection';

export interface ContentSearchAdapter {
  runSearchQuery(searchTerm: string, filterSelection: FilterSelection[]): Observable<any[]>;
  
  loadSearchFilters(): Observable<ContentSearchFilter[]>;
}
