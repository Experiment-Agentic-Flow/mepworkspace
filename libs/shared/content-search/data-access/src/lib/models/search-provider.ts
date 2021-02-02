import { ContentSearchAdapter } from "./content-search-adapter";

/**
 * Internal interface for the the content search provider
 */
export interface SearchProvider {
  id: string;
  name: string;
  key: string;
  searchAdapter: ContentSearchAdapter;
}
