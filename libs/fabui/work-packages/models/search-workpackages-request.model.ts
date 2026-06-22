import { PaginationCriteria } from './pagination-criteria.model';
import { SearchCriteria } from './search-criteria.model';
import { SortField } from './sort-field.model';

export interface SearchWorkPackagesRequest {
  search?: SearchCriteria;
  pagination: PaginationCriteria;
  sort?: SortField[] | null;
}
