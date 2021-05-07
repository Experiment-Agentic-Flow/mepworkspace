import { SearchFilterCategory } from "@hcworkspace/teklamep/contentbrowser/util";

export interface SearchParams {
  searchTerm: string;
  filters?: SearchFilterCategory[]
}

export interface PagedSearchParams extends SearchParams {
  pageNumber: number;
  pageSize: number;
}
