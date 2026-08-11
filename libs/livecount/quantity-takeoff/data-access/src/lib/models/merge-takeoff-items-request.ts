import { IClaimedElement } from '@hcworkspace/livecount/quantity-takeoff/model';

export interface MergeTakeoffItemsRequest {
  estimateId: string;
  description: string;
  itemType: string;
  claimedElements: IClaimedElement[];
}
