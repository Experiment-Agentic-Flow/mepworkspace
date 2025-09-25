import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationDeleteTarget } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

/**
 * Interface for the 'UpdateTakeoffSagaRequest' data
 */
export interface UpdateTakeoffSagaRequest {
  estimateId?: string;
  annotationIdentifierList?: AnnotationDeleteTarget[];
  estimateLineItemQuantityUpdates?: {
    estimateLineItemId?: string;
    length?: number;
    count?: number;
  }[];
  annotationGroups?: AnnotationGroup[];
}
