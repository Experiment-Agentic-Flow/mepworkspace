import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { Observable } from 'rxjs';
import { ExtendedDiscoveryItem, TrimbleContentListItem } from '../../data-access/src/lib/models/trimble-content-list-item.model';

export abstract class TrimbleContentExplorerApi {
  abstract extendedData$: Observable<TrimbleContentListItem[]>;
  abstract listId$: Observable<string>;
  abstract getExtendedData(topazIds: string[]): void;
  abstract updateContentItemsWithCustomProperties(contentItems: ContentItem[], laborUnit: LaborUnits): Promise<ContentItem[]>;
  abstract updateDiscoveryItemsWithCustomProperties(items: DiscoveryItem[], laborUnit: LaborUnits): Promise<DiscoveryItem[]>;
  abstract extendDiscoveryItemsWithCustomProperties(topazData: DiscoveryItem[], needRefreshData: boolean, onFailureCallback?: () => void): Promise<ExtendedDiscoveryItem[]>;
}
