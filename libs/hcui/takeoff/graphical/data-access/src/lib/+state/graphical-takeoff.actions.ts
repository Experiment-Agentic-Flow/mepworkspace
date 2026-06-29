import { UpdateTakeoffSagaRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import { ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import { createAction, props } from '@ngrx/store';

export const saveAnnotationsFailure = createAction(
  '[GraphicalTakeoff] Save Annotations Failure',
  props<{ error: any }>()
);

export const saveTakeoffCompleted = createAction('[GraphicalTakeoff] Save Takeoff Completed');

export const initializeStateForCreateLineItemsAnnotation = createAction(
  '[GraphicalTakeoff] Initialize State For Create Line Items Annotation'
);

export const updateTakeoff = createAction(
  '[GraphicalTakeoff] Update Takeoff',
  props<{
    updateTakeoffInformation: UpdateTakeoffSagaRequest;
  }>()
);

export const designationDrawAndCommit = createAction(
  '[AutoCount] Designation Draw And Commit',
  props<{ resultsToDraw: ResultsToDraw; itemId: string; name: string }>()
);

export const designationDrawAndCommitCompleted = createAction(
  '[AutoCount] Designation Draw And Commit Completed'
);
