import { Distributor } from './distributor.model';

export interface PaginatedDistributors {
  items: Distributor[];
  itemCount: number;
  totalPages: number;
  totalItems: number;
  pageNumber: number;
  pageSize: number;
}
