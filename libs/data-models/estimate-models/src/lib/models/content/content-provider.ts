import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Observable } from 'rxjs';
import { ContentItem } from './content-item.model';

export interface ContentProvider {
  providerKey: string;
  contentSearchConfig: ContentSearchProviderConfig;
  getContentDetails: (itemId: string) => Observable<ContentItem>;
  getSizeDetails?: (sizeId: string) => { unitPrice: number; laborHours: number };
}
