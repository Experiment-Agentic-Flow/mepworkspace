import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { PriceOrigin } from '@hcworkspace/takeoff/estimate/model';

export interface TrimbleContentListItem extends ContentListItem {
  itemProps: Partial<TrimbleContentProps>;
}

export interface TrimbleContentProps {
  netPrice: number;
  netPriceManuallyChanged: boolean;
  customLabor: number;
  customLaborManuallyChanged: boolean;
  discountMultiplier: number;
  discountMultiplierManuallyChanged: boolean;
}

export type TrimbleContentListItemCreation = Pick<
  TrimbleContentListItem,
  'sourceIdentifier' | 'description' | 'itemProps'
>;

export type ExtendedDiscoveryItem = DiscoveryItem & TrimbleContentProps & { extendedDataId: string, priceOrigin: PriceOrigin };
