import { EstimateLineItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

export interface TakeoffAddItemComponentReadyEventArgs {
  estimateLineItem: EstimateLineItem;
  api?: {
    cancel: () => void;
    commit: () => void;
    clearItemQuantity: () => void;
    editQuantity?: (quantity: number) => void;
  }
}

export interface TakeoffAddItemMeasureTypeEventArgs {
  estimateLineItem: EstimateLineItem;
  measureType: ItemMeasureType;
}

export interface TakeoffAddItemQuantityClearedEventArgs {
  estimateLineItem: EstimateLineItem;
}
