export interface SearchParams {
  searchTerm: string;
}

export interface PagedSearchParams extends SearchParams {
  pageNumber: number;
  pageSize: number;
}
