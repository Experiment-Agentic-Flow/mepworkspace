import { PropertyType } from '@hcworkspace/livecount/models/model';

export interface PropertyDetail {
  quantityTakeoffId?: string;
  value: number | string;
  originalValue?: number | string;
  annotationId?: string;
  hasAnnotation?: boolean;
  isManuallyEdited?: boolean;
  propertyType?: PropertyType;
  unit?: string;
  drawingId?: string;
}
