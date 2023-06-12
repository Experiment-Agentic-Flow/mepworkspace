import { QuantityTakeoffItemType } from "./quantity-takeoff-item-type";
import { QuantityValue } from "./quantity-value";

export interface QuantityTakeoffItem {
    id: string;
    itemDescription: string;
    itemType: QuantityTakeoffItemType;
    estimateId: string;
    count?: QuantityValue;
    width?: QuantityValue;
    height?: QuantityValue;
    perimeter?: QuantityValue;
    elementSurfaceArea?: QuantityValue;
  }
  