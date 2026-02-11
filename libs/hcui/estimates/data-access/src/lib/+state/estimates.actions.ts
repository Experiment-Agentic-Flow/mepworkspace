import { EstimateToCreate } from '@hcworkspace/hcui/estimates/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { createAction, props } from '@ngrx/store';
import { DuplicateOptions } from 'libs/hcui/estimates/model/src/lib/models/duplicate-options';

export const startCreateEstimate = createAction(
  '[Estimates] Start Create Estimate',
  props<{
    estimateToCreate: EstimateToCreate;
  }>()
);

export const setEstimateToCreateForCopy = createAction(
  '[Estimates] Set Estimate To Create For Copy',
  props<{
    estimateToCreate: EstimateToCreate;
  }>()
);

export const copyEstimateWithTakeoffSuccess = createAction(
  '[Estimates] Copy Estimate With Takeoff Success',
  props<{ createEstimateInformation: { success: boolean; estimate?: Estimate; errorMessage?: string } }>()
);

export const copyEstimateWithTakeoffFailure = createAction(
  '[Estimates] Copy Estimate With Takeoff Failed',
  props<{ createEstimateInformation: { success: boolean; estimate?: Estimate; errorMessage?: string } }>()
);

export const clearEstimateToCreate = createAction('[Estimates] Clear Estimate To Create');

export const deleteAllEstimatesForProject = createAction(
  '[Estimates] Delete All Estimates For Project',
  props<{ projectId: string }>()
);

export const deleteAllEstimatesForProjectSuccess = createAction(
  '[Estimates] Delete All Estimates For Project Success',
  props<{ projectId: string }>()
);

export const deleteAllEstimatesForProjectFailure = createAction(
  '[Estimates] Delete All Estimates For Project Failure',
  props<{ error: any }>()
);

export const loadEstimatesByProjectId = createAction(
  '[Estimates] Load Estimates By ProjectId',
  props<{ projectId: string }>()
);

export const failedProjectCreationFromManageEstimate = createAction(
  '[Estimates] Failed Project Creation From Manage Estimate'
);

export const createEstimateByOrchestratorSuccess = createAction(
  '[Estimates] Create Estimate By Orchestrator Success',
  props<{ createEstimateInformation: { success: boolean; estimate?: Estimate; errorMessage?: string } }>()
);
export const createEstimateByOrchestratorFailed = createAction(
  '[Estimates] Create Estimate By Orchestrator Failed',
  props<{ createEstimateInformation: { success: boolean; estimate?: Estimate; errorMessage?: string } }>()
);
export const openEstimateOnCreateSuccess = createAction('[Estimates] Open Estimate On Create Success');

export const setIsOnManageEstimate = createAction(
  '[Estimates] Set isOnManageEstimate',
  props<{ isOnManageEstimate: boolean }>()
);

export const setIsOnCopyEstimateWithTakeoff = createAction(
  '[Estimates] Set isOnCopyEstimateWithTakeoff',
  props<{ isOnCopyEstimateWithTakeoff: boolean; estimateName: string; duplicateOptions: DuplicateOptions }>()
);

export const setIsInvalidMcaaToken = createAction(
  '[Estimates] Set Is Invalid Mcaa Token',
  props<{ invalid: boolean }>()
);

export const createEstimateByOrchestrator = createAction('[Estimates] Create Estimate By Orchestrator');

export const copyEstimateWithTakeoff = createAction('[Estimates] Copy Estimate With Takeoff');

export const validateMCAAToken = createAction('[Estimates] Validate MCAA Token ');

export const validateMCAATokenSuccess = createAction('[Estimates] Validate MCAA Token Success');
