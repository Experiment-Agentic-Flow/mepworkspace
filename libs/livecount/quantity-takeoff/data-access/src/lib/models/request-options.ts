import { FilterOptions } from './filter-options';

export interface RequestOptions {
  filterOptions: FilterOptions;
}

export interface UpdateQuantityRequest {
  key: string;
  values: string;
}
