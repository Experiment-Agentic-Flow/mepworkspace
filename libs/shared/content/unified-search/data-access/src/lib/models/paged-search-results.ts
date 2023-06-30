import { SearchResults } from './search-results';

export interface PagedSearchResults extends SearchResults {
  totalCount: number;
}
