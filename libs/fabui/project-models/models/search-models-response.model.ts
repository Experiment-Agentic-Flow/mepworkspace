import { IModel } from './model.model';
import { PaginationMetadata } from './pagination-metadata.model';
import { SearchCriteria } from './search-criteria.model';
import { SortField } from './sort-field.model';

export interface SearchModelsResponse {
  data?: IModel[] | null;
  search?: SearchCriteria;
  pagination?: PaginationMetadata;
  sort?: SortField[] | null;
}
