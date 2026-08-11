import { PropertyDetail } from './property-detail';
import { Model3DIdentifier } from './model-3D-identifier';
import { ModelProperties } from './model-properties';

export interface QuantityTakeoffItem {
  id: string;
  itemDescription: string;
  itemType: string;
  parentId?: string;
  //After implementing 2D changes to send below params, null reference should be removed.
  connectFileId?: string; // connectFileId or drawingId
  jobModelId?: string; // unique pset id generated when adding model to a job(To cater for duplicate models in a job)
  sourceFileId?: string; // consolidated source file ID for parent rows only (a model ID, a drawing ID, 'Varies', or '')
  origin: string;
  estimateId: string;
  count?: PropertyDetail;
  model3DItemIdIndex?: Model3DIdentifier;
  properties?: ModelProperties[];
}
