import { FilterOptions } from './filter-options';

export interface RequestOptions {
  filterOptions: FilterOptions;
  distinctBy?: DistinctBy;
}

export type DistinctBy = 'ItemId';
