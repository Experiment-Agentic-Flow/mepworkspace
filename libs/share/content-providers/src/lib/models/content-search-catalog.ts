import { ContentSearchAdapter } from './content-search-adapter';

/**
 * Wrapper for the the underlying content adapter
 */
export interface ContentSearchCatalog {
  id: string;
  description: string;
  contentAdaper: ContentSearchAdapter;
}
