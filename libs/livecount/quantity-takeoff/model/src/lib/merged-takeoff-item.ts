import { IClaimedElement } from './claimed-element';

/** A persisted record representing two or more 3D takeoff items merged into one. */
export interface IMergedTakeoffItem {
  id: string;
  estimateId: string;
  description: string;
  childDescriptionSnapshot: string;
  itemType: string;
  claimedElements: IClaimedElement[];
}
