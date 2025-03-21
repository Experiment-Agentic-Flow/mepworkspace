import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { createAction, props } from '@ngrx/store';

export const startCreateEstimate = createAction(
  '[Estimates] Start Create Estimate',
  props<{
    estimateToCreate: {
      transactionId: string;
      estimateViewModel: Estimate;
      generateNewProject: boolean;
      projectInfo?: { projectId?: string; projectName?: string; trimbleConnectLicenseId?: string };
      templateEstimateId?: string;
      customerForest: string;
    };
  }>()
);

export const setEstimateToCreateForCopy = createAction(
  '[Estimates] Set Estimate To Create For Copy',
  props<{
    estimateToCreate: {
      transactionId: string;
      estimateViewModel: Estimate;
      generateNewProject: boolean;
      projectInfo?: { projectId?: string; projectName?: string; trimbleConnectLicenseId?: string };
      templateEstimateId?: string;
      customerForest: string;
    };
  }>()
);

export const createEstimateWithTakeoffSuccess = createAction(
  '[Estimates] Create Estimate With Takeoff Success',
  props<{ createEstimateInformation: { success: boolean; estimate?: Estimate; errorMessage?: string } }>()
);

export const createEstimateWithTakeoffFailed = createAction(
  '[Estimates] Create Estimate With Takeoff Failed',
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

export const setIsOnCopyEstimateTakeoff = createAction(
  '[Estimates] Set isOnCopyEstimateTakeoff',
  props<{ isOnCopyEstimateTakeoff: boolean }>()
);

export const setIsInvalidMcaaToken = createAction(
  '[Estimates] Set Is Invalid Mcaa Token',
  props<{ invalid: boolean }>()
);

export const startCopyEstimateTakeoff = createAction('[Estimates] Start Copy Estimate Takeoff');

export const copyEstimateTakeoffSuccess = createAction('[Estimates] Copy Estimate Takeoff Success');

export const copyEstimateTakeoffFailed = createAction('[Estimates] Copy Estimate Takeoff Failed');
