import { Distributor } from './distributor.model';

export interface Paginated<T> {
  items: T[];
  itemCount: number;
  totalPages: number;
  totalItems: number;
  pageNumber: number;
  pageSize: number;
}
