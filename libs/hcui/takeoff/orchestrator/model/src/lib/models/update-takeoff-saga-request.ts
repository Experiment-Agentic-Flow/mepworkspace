import { AnnotationGroupSaveObjectRequest } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationToDeleteInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

/**
 * Interface for the 'UpdateTakeoffSagaRequest' data
 */
export interface UpdateTakeoffSagaRequest {
  estimateId?: string;
  annotationIdentifierList?: AnnotationToDeleteInfo[];
  estimateLineItemQuantityUpdates?: {
    estimateLineItemId?: string;
    length?: number;
    count?: number;
  }[];
  annotationGroups?: AnnotationGroupSaveObjectRequest[];
}
