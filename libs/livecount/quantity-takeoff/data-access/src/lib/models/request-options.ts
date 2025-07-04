import { FilterOptions } from './filter-options';

export interface RequestOptions {
  filterOptions: FilterOptions;
}

export interface UpdateQuantityRequest {
  id: string;
  estimateId: string;
  parentId?: string;
  changeSet: string[];
}
