import { PropertyType } from "@hcworkspace/livecount/models/model";

export interface PropertyDetail {
  quantityTakeoffId?: string;
  value: number | string;
  originalValue?: number;
  annotationId?: string;
  hasAnnotation?: boolean;
  isManuallyEdited?: boolean;
  propertyType?: PropertyType;
  unit?: string;
}