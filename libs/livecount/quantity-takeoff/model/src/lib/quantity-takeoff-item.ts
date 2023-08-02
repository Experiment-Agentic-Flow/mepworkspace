import { QuantityValue } from "./quantity-value";

export interface QuantityTakeoffItem {
    id: string;
    itemDescription: string;
    itemType: string;
    estimateId: string;
    count?: QuantityValue;
    width?: QuantityValue;
    height?: QuantityValue;
    perimeter?: QuantityValue;
    elementSurfaceArea?: QuantityValue;
  }
  