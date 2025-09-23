import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

/**
 * Interface for the 'UpdateTakeoffSagaRequest' data
 */
export interface UpdateTakeoffSagaRequest {
  estimateId?: string;
  annotationIdentifierList?: {
    measurementId: string;
    annotationId: string;
  }[];
  estimateLineItemQuantityUpdates?: {
    estimateLineItemId?: string;
    length?: number;
    count?: number;
  }[];
  annotationGroups?: AnnotationGroup[];
}
