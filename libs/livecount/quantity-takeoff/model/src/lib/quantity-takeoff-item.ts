import { OriginType } from './quantity-origin-type';
import { QuantityValue } from './quantity-value';
import { Model3DIdentifier } from './model-3D-identifier';

export interface QuantityTakeoffItem {
  id: string;
  itemDescription: string;
  itemType: string;
  //After implementing 2D changes to send below params, null reference should be removed.
  referenceId?: string; // connectFileId or drawingId
  instanceId?: string; // unique pset id generated when adding model to a job(To cater for duplicate models in a job)
  origin: OriginType;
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
  model3DItemIdIndex?: Model3DIdentifier;
}