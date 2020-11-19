import { ContentSearchProvider } from "./content-search-provider";

/**
 * Internal wrapper for the the content search provider adapter
 */
export interface ContentProvider {
  id: string;
  name: string;
  translationKey: string;
  searchProvider: ContentSearchProvider;
}
