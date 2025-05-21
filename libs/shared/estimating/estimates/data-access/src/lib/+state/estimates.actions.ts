import { Estimate, EstimateInfo, EstimateWithCustomerId, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { createAction, props } from '@ngrx/store';

export const estimatesEffectsInit = createAction('[Estimates] Init');

export const apiErrorEstimates = createAction('[Estimates] API Error Estimates', props<{ error: any }>());

export const loadAllEstimatesInfo = createAction(
  '[Estimates] Load All Estimates Info',
  props<{ userProjects: ProjectResponse[] }>()
);

export const loadAllEstimatesInfoSuccess = createAction(
  '[Estimates] Load All Estimates Info Success',
  props<{ estimates: EstimateInfo[] }>()
);

export const loadAllEstimatesInfoFailure = createAction(
  '[Estimates] Load All Estimates Info Failure',
  props<{ error: any }>()
);

export const createEstimate = createAction('[Estimates] Create Estimate', props<{ estimate: Estimate }>());

export const createEstimateSuccess = createAction(
  '[Estimates] Create Estimate Success',
  props<{ estimate: Estimate }>()
);

export const createEstimateFailure = createAction('[Estimates] Create Estimate Failure', props<{ error: any }>());

export const selectEstimate = createAction('[Estimates] Select Estimate', props<{ id: string }>());

export const selectEstimateSuccess = createAction(
  '[Estimates] Select Estimate Success',
  props<{ estimate: Estimate }>()
);

export const selectEstimateFailure = createAction('[Estimates] Select Estimate Failure', props<{ error: any }>());

export const selectNextEstimate = createAction('[Estimates] Select Next Estimate');

export const applyPendingChangesForSelectedEstimate = createAction(
  '[Estimates] Apply Pending Changes For Selected Estimate'
);

export const applyPendingChangesForSelectedEstimateSuccess = createAction(
  '[Estimates] Apply Pending Changes For Selected Estimate Success',
  props<{ estimate: Estimate }>()
);

export const applyPendingChangesForSelectedEstimateFailure = createAction(
  '[Estimates] Apply Pending Changes For Selected Estimate Failure'
);

export const deleteEstimate = createAction('[Estimates] Delete Estimate', props<{ id: string }>());

export const deleteEstimateSuccess = createAction('[Estimates] Delete Estimate Success', props<{ id: string }>());

export const deleteEstimateFailure = createAction('[Estimates] Delete Estimate Failure', props<{ error: any }>());

export const updateEstimate = createAction('[Estimates] Update Estimate', props<{ updatedEstimate: Estimate }>());

export const editEstimate = createAction('[Estimates] Edit Estimate', props<{ estimate: Estimate }>());

export const editEstimateSuccess = createAction(
  '[Estimates] Edit Estimate Success',
  props<{ estimate: Estimate; showSuccessToast: boolean }>()
);

export const editEstimateFailure = createAction('[Estimates] Edit Estimate Failure', props<{ error: any }>());

export const setNextEstimate = createAction(
  '[Estimates] Set Next Estimate',
  props<{ estimate: EstimateWithCustomerId }>()
);

export const selectPhysicalDrawing = createAction(
  '[Estimates] Select Physical Drawing',
  props<{ drawingId: string }>()
);

export const clearSelectedEstimate = createAction('[Estimates] Clear Selected Estimate');

export const setNextSubJob = createAction(
  '[Estimates] Set Next Sub Job',
  props<{ estimateId: string; subJob: SubJob }>()
);

export const selectSubJob = createAction('[Estimates] Select Sub Job', props<{ subJob: SubJob }>());

export const clearSelectedSubJob = createAction('[Estimates] Clear Selected Sub Job');

export const updateEstimateItemsScale = createAction(
  '[Estimates] Update Estimate Items Scale',
  props<{ drawingId: string; scaleMultiplierRatio: number }>()
);
