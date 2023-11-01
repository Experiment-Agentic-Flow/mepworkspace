import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';
import { ContentItem } from './content-item.model';

export interface ContentProvider {
  providerKey: string;
  contentSearchConfig: ContentSearchProviderConfig;
  getContentDetails: (itemId: string, isFeatureFlagEnabled?: boolean) => Observable<ContentItem>;
}
