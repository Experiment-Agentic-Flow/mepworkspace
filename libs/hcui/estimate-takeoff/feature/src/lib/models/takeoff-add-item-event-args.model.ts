import { EstimateLineItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

export interface TakeoffAddItemComponentReadyEventArgs {
  estimateLineItem: EstimateLineItem;
  onCommit: () => void;
  onCancel: () => void;
  resetItemQuantity: () => void;
}

export interface TakeoffAddItemMeasureTypeEventArgs {
  measureType: ItemMeasureType;
  estimateLineItem: EstimateLineItem;
}

export interface TakeoffAddItemQuantityClearedEventArgs {
  estimateLineItem: EstimateLineItem;
}
