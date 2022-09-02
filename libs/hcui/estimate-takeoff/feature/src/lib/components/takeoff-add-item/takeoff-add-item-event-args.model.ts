import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';

export interface TakeoffAddItemComponentReadyEventArgs {
  estimateLineItem: EstimateLineItem;
  api?: {
    cancel: () => void;
    commit: () => void;
    clearItemQuantity: () => void;
    setQuantity?: (quantity: number) => void;
  };
}

export interface TakeoffAddItemMeasureTypeEventArgs {
  estimateLineItem: EstimateLineItem;
  measureType: ItemMeasureType;
}

export interface TakeoffAddItemQuantityClearedEventArgs {
  estimateLineItem: EstimateLineItem;
}

export interface TakeoffCommittedEventArgs {
  shouldSaveAnnotation?: boolean;
}
