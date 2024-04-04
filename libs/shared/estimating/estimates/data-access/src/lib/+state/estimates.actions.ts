import { createAction, props } from '@ngrx/store';
import {
  Estimate,
  EstimateInfo,
  EstimateWithCustomerId,
  LaborUnits,
  MeasurementSystem,
  SubJob,
} from '@hcworkspace/shared/estimating/estimates/model';
import { DiscriminatorIndustry, DrawingView } from '@hcworkspace/data-models/estimate-models';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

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

//loadThumbNails is used from estimate-component but loadThumbNailsSuccess is never dispatched from effects
//export const loadThumbNails = createAction('[Estimates] Load Thumbnails', props<{ estimateIds: string[] }>());

// export const loadThumbNailsSuccess = createAction(
//   '[Estimates] Load Thumbnails Success',
//   props<{ drawingViews: DrawingView[] }>()
// );

export const createEstimate = createAction('[Estimates] Create Estimate', props<{ estimate: Estimate }>());

export const createEstimateSuccess = createAction(
  '[Estimates] Create Estimate Success',
  props<{ estimate: Estimate }>()
);

export const createEstimateFailure = createAction('[Estimates] Create Estimate Failure', props<{ error: any }>());

export const selectEstimate = createAction('[Estimates] Select Estimate', props<{ id: string }>());

export const selectEstimateSuccess = createAction(
  '[Estimates] Select Estimate Success',
  props<{ estimate: Estimate; estimateInfo: EstimateInfo }>()
);

export const selectEstimateFailure = createAction('[Estimates] Select Estimate Failure', props<{ error: any }>());

export const selectNextEstimate = createAction('[Estimates] Select Next Estimate');

export const deleteEstimate = createAction('[Estimates] Delete Estimate', props<{ id: string }>());

export const deleteEstimateSuccess = createAction('[Estimates] Delete Estimate Success', props<{ id: string }>());

export const deleteEstimateFailure = createAction('[Estimates] Delete Estimate Failure', props<{ error: any }>());

export const updateEstimate = createAction('[Estimates] Update Estimate', props<{ updatedEstimate: Estimate }>());

export const editEstimate = createAction(
  '[Estimates] Edit Estimate',
  props<{ estimate: Estimate; removeFromActiveEstimates?: boolean }>()
);

export const editEstimateSuccess = createAction(
  '[Estimates] Edit Estimate Success',
  props<{ estimate: Estimate; removeFromActiveEstimates?: boolean }>()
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

export const changeLaborSavingStatus = createAction(
  '[Estimates] Change Labor Saving Status',
  props<{ change: boolean }>()
);

export const changeLaborUnits = createAction(
  '[Estimates] Change Labor Units',
  props<{ estimate: Estimate; oldLaborUnits: LaborUnits }>()
);

export const revertEditedEstimateLaborUnits = createAction(
  '[Estimates] Revert Edited Estimate Labor Units',
  props<{ estimate: Estimate }>()
);

export const setNextSubJob = createAction(
  '[Estimates] Set Next Sub Job',
  props<{ estimateId: string; subJob: SubJob }>()
);

export const selectSubJob = createAction('[Estimates] Select Sub Job', props<{ subJob: SubJob }>());

export const clearSelectedSubJob = createAction('[Estimates] Clear Selected Sub Job');

export const updateMeasurementAndIndustry = createAction(
  '[Estimates] Update Measurement And Industry',
  props<{ estimateId: string; systemOfMeasurement: MeasurementSystem; industry: DiscriminatorIndustry }>()
);
