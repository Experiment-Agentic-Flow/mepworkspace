import { Estimate, EstimateInfo, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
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

export const selectEstimate = createAction('[Estimates] Select Estimate', props<{ estimate: Estimate }>());

export const loadAndSelectEstimate = createAction('[Estimates] Load And Select Estimate', props<{ id: string }>());

export const loadAndSelectEstimateSuccess = createAction(
  '[Estimates] Load And Select Estimate Success',
  props<{ estimate: Estimate }>()
);

export const loadAndSelectEstimateFailure = createAction(
  '[Estimates] Load And Select Estimate Failure',
  props<{ error: any }>()
);

export const deleteEstimate = createAction('[Estimates] Delete Estimate', props<{ id: string }>());

export const deleteEstimateSuccess = createAction('[Estimates] Delete Estimate Success', props<{ id: string }>());

export const deleteEstimateFailure = createAction('[Estimates] Delete Estimate Failure', props<{ error: any }>());

export const updateEstimate = createAction('[Estimates] Update Estimate', props<{ updatedEstimate: Estimate }>());

export const updateSelectedEstimate = createAction(
  '[Estimates] Update Selected Estimate',
  props<{ estimate: Estimate }>()
);

export const updateSelectedEstimateSuccess = createAction(
  '[Estimates] Update Selected Estimate Success',
  props<{ estimate: Estimate; showSuccessToast: boolean }>()
);

export const updateSelectedEstimateFailure = createAction(
  '[Estimates] Update Selected Estimate Failure',
  props<{ error: any }>()
);

export const selectPhysicalDrawing = createAction(
  '[Estimates] Select Physical Drawing',
  props<{ drawingId: string }>()
);

export const clearSelectedEstimate = createAction('[Estimates] Clear Selected Estimate');

export const selectSubJob = createAction('[Estimates] Select Sub Job', props<{ subJob: SubJob }>());

export const clearSelectedSubJob = createAction('[Estimates] Clear Selected Sub Job');

export const updateEstimateItemsScale = createAction(
  '[Estimates] Update Estimate Items Scale',
  props<{ drawingId: string; scaleMultiplierRatio: number }>()
);
