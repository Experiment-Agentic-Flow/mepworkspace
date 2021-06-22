import { FilterOptions } from './filter-options';

export interface RequestOptions {
  filterOptions: FilterOptions;
  distinctBy?: DistinctBy;
  authorizationToken: string;
}

export type DistinctBy = 'ItemId';
