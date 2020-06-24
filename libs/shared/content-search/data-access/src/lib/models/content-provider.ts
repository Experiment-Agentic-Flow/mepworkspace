import { ContentSearchProvider } from './content-search-provider';

/**
 * Wrapper for the the content search and filter provider adapters
 */
export interface ContentProvider {
  id: string;
  name: string;
  searchProvider: ContentSearchProvider;
}
