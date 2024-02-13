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

export const estimatesEffectsInit = createAction('[Estimates] Init');

export const apiErrorEstimates = createAction('[Estimates] API Error Estimates', props<{ error: any }>());

export const loadEstimates = createAction('[Estimates] Load Estimates');

export const loadEstimatesSuccess = createAction(
  '[Estimates] Load Estimates Success',
  props<{ estimates: Estimate[] }>()
);

export const loadEstimatesFailure = createAction('[Estimates] Load Estimates Failure', props<{ error: any }>());

export const loadEstimatesInfo = createAction('[Estimates] Load Estimates Info');

export const loadEstimatesInfoSuccess = createAction(
  '[Estimates] Load Estimates Info Success',
  props<{ estimates: EstimateInfo[] }>()
);

export const loadEstimatesInfoFailure = createAction('[Estimates] Load Estimates InfoInfoFailure', props<{ error: any }>());

export const loadEstimate = createAction('[Estimates] Load Estimate', props<{ id: string }>());

export const loadEstimateSuccess = createAction('[Estimates] Load Estimate Success', props<{ estimate: Estimate }>());

export const loadEstimateFailure = createAction('[Estimates] Load Estimate Failure', props<{ error: any }>());

export const unloadEstimate = createAction('[Estimates] Unload Estimate');

export const loadEstimateFirstDrawingSuccess = createAction(
  '[Estimates] Load Estimate First Drawing Success',
  props<{ drawing: { estimateId: string; thumbnailPath: string; rotation: number } }>()
);

export const loadThumbNails = createAction('[Estimates] Load Thumbnails', props<{ estimateIds: string[] }>());

export const loadThumbNailsSuccess = createAction(
  '[Estimates] Load Thumbnails Success',
  props<{ drawingViews: DrawingView[] }>()
);

export const createEstimate = createAction('[Estimates] Create Estimate', props<{ estimate: Estimate }>());

export const createEstimateSuccess = createAction(
  '[Estimates] Create Estimate Success',
  props<{ estimate: Estimate }>()
);

export const createEstimateFailure = createAction('[Estimates] Create Estimate Failure', props<{ error: any }>());

export const selectEstimate = createAction('[Estimates] Select Estimate', props<{ id: string }>());

export const selectNextEstimate = createAction('[Estimates] Select Next Estimate');

export const deleteEstimate = createAction('[Estimates] Delete Estimate', props<{ id: string }>());

export const deleteEstimateSuccess = createAction('[Estimates] Delete Estimate Success', props<{ id: string }>());

export const deleteEstimateFailure = createAction('[Estimates] Delete Estimate Failure', props<{ error: any }>());

export const updateEstimates = createAction('[Estimates] Update Estimates', props<{ updatedEstimates: Estimate[] }>());

export const editEstimate = createAction('[Estimates] Edit Estimate', props<{ estimate: Estimate, removeFromActiveEstimates?: boolean }>());

export const editEstimateSuccess = createAction('[Estimates] Edit Estimate Success', props<{ estimate: Estimate; removeFromActiveEstimates?: boolean }>());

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
