import { QuantityValue } from "./quantity-value";

export interface QuantityTakeoffItem {
  id: string;
  itemDescription: string;
  itemType: string;
  estimateId: string;
  count?: QuantityValue;
  length?: QuantityValue;
  width?: QuantityValue;
  height?: QuantityValue;
  netVolume?: QuantityValue;
  grossVolume?: QuantityValue;
  bottomSurfaceArea?: QuantityValue;
  topSurfaceArea?: QuantityValue;
  endsSurfaceArea?: QuantityValue;
  netReferenceSideSurfaceArea?: QuantityValue;
  netOppositeReferenceSideSurfaceArea?: QuantityValue;
  referenceSideOpeningSurfaceArea?: QuantityValue;
  oppositeReferenceSideOpeningSurfaceArea?: QuantityValue;
  perimeter?: QuantityValue;
  edgePerimeter?: QuantityValue;
  netBottomSurfaceArea?: QuantityValue;
  netTopSurfaceArea?: QuantityValue;
  edgeSurfaceArea?: QuantityValue;
  holeCount?: QuantityValue;
  holePerimeter?: QuantityValue;
  holeSurfaceArea?: QuantityValue;
  referenceSideSurfaceArea?: QuantityValue;
  oppositeReferenceSideSurfaceArea?: QuantityValue;
  verticalSurfaceArea?: QuantityValue;
  elementSurfaceArea?: QuantityValue;
  surfaceArea?: QuantityValue;
  floorSurfaceArea?: QuantityValue;
  treadSurfaceArea?: QuantityValue;
  sideSurfaceArea?: QuantityValue;
  verticalMullions?: QuantityValue;
  horizontalMullions?: QuantityValue;
}
