import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

/**
 * Interface for the 'UpdateTakeoffSagaRequest' data
 */
export interface UpdateTakeoffSagaRequest {
  estimateId?: string;
  automaticFittingsToDelete?: string[];
  estimateLineItemQuantityUpdates?: {
    estimateLineItemId?: string;
    length?: number;
    count?: number;
  }[];
  annotationGroups?: AnnotationGroup[];
}
