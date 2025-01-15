export interface Paginated<T> {
  facets?: {
    categories?: { name: string; value: string; count: number }[];
    manufacturers?: { name: string; value: string; count: number }[];
    materials?: { name: string; value: string; count: number }[];
    installTypes?: { name: string; value: string; count: number }[];
    productTypes?: { name: string; value: string; count: number }[];
  };
  items: T[];
  itemCount: number;
  totalPages: number;
  totalItems: number;
  pageNumber: number;
  pageSize: number;
  loading?: boolean;
}
