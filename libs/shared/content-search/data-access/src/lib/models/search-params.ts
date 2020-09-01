import { SearchFilterCategory } from "./search-filter-category";

export interface SearchParams {
  searchTerm: string;
  filters?: SearchFilterCategory[]
}

export interface PagedSearchParams extends SearchParams {
  pageNumber: number;
  pageSize: number;
}
