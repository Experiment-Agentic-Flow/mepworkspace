import { OriginType } from './quantity-origin-type';
import { QuantityValue } from './quantity-value';
import { Model3DIdentifier } from './model-3D-identifier';
import { ModelProperties } from './model-properties';

export interface QuantityTakeoffItem {
  id: string;
  itemDescription: string;
  itemType: string;
  parentId?: string;
  //After implementing 2D changes to send below params, null reference should be removed.
  referenceId?: string; // connectFileId or drawingId
  jobModelId?: string; // unique pset id generated when adding model to a job(To cater for duplicate models in a job)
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
  referenceSideOpeningSurfaceArea?: QuantityValue;
  oppositeReferenceSideOpeningSurfaceArea?: QuantityValue;
  perimeter?: QuantityValue;
  edgePerimeter?: QuantityValue;
  edgeSurfaceArea?: QuantityValue;
  holeCount?: QuantityValue;
  holePerimeter?: QuantityValue;
  holeSurfaceArea?: QuantityValue;
  referenceSideSurfaceArea?: QuantityValue;
  oppositeReferenceSideSurfaceArea?: QuantityValue;
  verticalSurfaceArea?: QuantityValue;
  elementSurfaceArea?: QuantityValue;
  floorSurfaceArea?: QuantityValue;
  treadSurfaceArea?: QuantityValue;
  sideSurfaceArea?: QuantityValue;
  model3DItemIdIndex?: Model3DIdentifier;
  properties?:ModelProperties[];
}