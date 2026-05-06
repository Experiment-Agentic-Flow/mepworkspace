export interface PagedResult<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  itemCount: number;
  totalItems: number;
  totalPages: number;
}
