export interface PaginationMetadata {
  pageIndex?: number;
  pageSize?: number;
  totalItems?: number;
  totalPages?: number;
  hasPrevious?: boolean;
  hasNext?: boolean;
}
