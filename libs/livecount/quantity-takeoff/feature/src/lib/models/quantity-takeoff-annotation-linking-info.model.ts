import { QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';

export interface QuantityTakeoffAnnotationLinkingInfo {
  quantityTakeoffId: string;
  fieldName: string;
  quantityAnnotationType: QuantityAnnotationType;
}
