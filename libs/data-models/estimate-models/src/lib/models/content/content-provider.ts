import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';
import { ContentItem } from './content-item.model';

export interface ContentProvider<T = any> {
  /** Key to identify the content provider */
  providerKey: string;

  /**
   * @deprecated Search configuration is marked for removal
   */
  contentSearchConfig?: ContentSearchProviderConfig;

  // getContentDetails: (itemId: string) => Observable<ContentItem<T>>;
  getContentDetails: (itemId: string, name?: string) => Observable<ContentItem<T>>;
}
