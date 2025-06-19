import { PropertyType } from "@hcworkspace/livecount/models/model";

export interface QuantityValue {
  quantityTakeoffId?: string;
  value: number;
  originalValue?: number;
  annotationId?: string;
  hasAnnotation?: boolean;
  isManuallyEdited?: boolean;
  propertyType?: PropertyType;
}