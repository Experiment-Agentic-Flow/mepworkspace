import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { Observable } from 'rxjs';

export abstract class TrimbleContentExplorerApi {
  abstract listId$: Observable<string>;
  abstract getExtendedData(topazIds: string[]): void;
  abstract updateContentItemsWithCustomProperties(
    contentItems: ContentItem[],
    laborUnit: LaborUnits
  ): Promise<ContentItem[]>;
  abstract updateDiscoveryItemsWithCustomProperties(
    items: DiscoveryItem[],
    laborUnit: LaborUnits
  ): Promise<DiscoveryItem[]>;
}
