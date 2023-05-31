import { QuantityTakeoffItemType } from "./quantity-takeoff-item-type";

export interface QuantityTakeoffItem {
    id: string;
    itemDescription: string;
    itemType: QuantityTakeoffItemType;
    count?: number;
    width?: number;
    height?: number;
    perimeter?: number;
    elementSurfaceArea?: number;
  }
  