import { createAction, props, union } from '@ngrx/store';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

export const updateTakeoff = createAction(
  '[TakeoffOrchestrator API] Update Takeoff',
  props<{ updateTakeoffInformation: {
    estimateId: string;
    estimateLineItemQuantityUpdates: { estimateLineItemId: string; length: number; count: number }[];
    //annotationsUpdates: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number };
  } }>()
);

export const TakeoffOrchestratorCommands = {
  updateTakeoff,
};

const allTakeoffOrchestratorCommands = union(TakeoffOrchestratorCommands);
export type TakeoffOrchestratorCommandsUnion = typeof allTakeoffOrchestratorCommands;

