import { FilterOptions } from './filter-options';

export interface RequestOptions {
  authorizationToken: string;
  filterOptions: FilterOptions;
  distinctBy?: DistinctBy;
}

export type DistinctBy = 'ItemId';
