import { QuantityValue } from "./quantity-value";

export interface QuantityTakeoffItem {
    id: string;
    itemDescription: string;
    itemType: string;
    //After implementing 2D changes to send below params, null reference should be removed.
    referenceId?: string; // connectFileId or drawingId
    instanceId?:string; // unique pset id generated when adding model to a job(To cater for duplicate models in a job)
    origin?:string; // Manual or 3D Model
    estimateId: string;
    count?: QuantityValue;
    width?: QuantityValue;
    height?: QuantityValue;
    perimeter?: QuantityValue;
    elementSurfaceArea?: QuantityValue;
  }
  