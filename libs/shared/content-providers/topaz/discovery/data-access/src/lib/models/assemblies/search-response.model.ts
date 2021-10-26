export interface DiscoverySearchResponse<T> {
    pageNumber: number;
    pageSize: number;
    sort?: [];
    itemCount: number;
    totalPages: number;
    totalItems: number;
    items: T[];
  }
  