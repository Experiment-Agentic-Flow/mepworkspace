import { ContentSearchProvider } from '@hcworkspace/shared/content-search/data-access';

/**
 * Wrapper for the the underlying content adapter
 */
export interface ContentSearchCatalog {
  id: string;
  description: string;
  contentSearchProvider: ContentSearchProvider;
}