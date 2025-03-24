import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

/**
 * Interface for the 'UpdateTakeoffSagaRequest' data
 */
export interface UpdateTakeoffSagaRequest {
  estimateId?: string;
  estimateLineItemQuantityUpdates?: {
    estimateLineItemId?: string;
    length?: number;
    count?: number;
    quantity?: number;
  }[];
  annotationGroupUpdates?: AnnotationGroup[];
}
