import { PaginationMetadata } from './pagination-metadata.model';
import { SearchCriteria } from './search-criteria.model';
import { SortField } from './sort-field.model';
import { IWorkPackage } from './work-package.model';

export interface SearchWorkPackagesResponse {
  data?: IWorkPackage[] | null;
  search?: SearchCriteria;
  pagination?: PaginationMetadata;
  sort?: SortField[] | null;
}
