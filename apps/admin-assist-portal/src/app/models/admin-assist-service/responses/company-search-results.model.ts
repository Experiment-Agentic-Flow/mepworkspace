export interface CompanySearchResults<T> {
  pageNumber: number;
  pageSize: number;
  itemCount: number;
  totalPages: number;
  totalItems: number;
  items: T[];
}
