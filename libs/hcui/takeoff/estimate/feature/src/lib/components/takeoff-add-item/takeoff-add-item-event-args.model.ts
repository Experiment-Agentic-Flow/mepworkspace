import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

export interface TakeoffAddItemComponentReadyEventArgs {
  estimateLineItem: EstimateLineItem;
  api?: {
    cancel: () => void;
    commit: () => void;
    clearItemQuantity: () => void;
    setQuantity?: (quantity: number) => void;
    closeTakeoffPanel: () => void;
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
