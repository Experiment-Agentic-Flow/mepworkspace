import { ResultFilterCategory } from "./result-filter-category";
import { SearchFilterCategory } from "./search-filter-category";

export interface SearchParams {
  searchTerm: string;
  filters?: Array<SearchFilterCategory>;
  resultFilters?: Array<ResultFilterCategory>;
}

export interface PagedSearchParams extends SearchParams {
  pageNumber: number;
  pageSize: number;
}
