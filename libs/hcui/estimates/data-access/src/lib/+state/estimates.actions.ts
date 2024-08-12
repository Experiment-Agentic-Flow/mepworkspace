import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { createAction, props } from '@ngrx/store';

export const startCreateEstimateJob = createAction(
  '[Estimates] Start Create Estimate Job',
  props<{ estimateToCreate: {
    transactionId: string;
    estimateViewModel: Estimate;
    generateNewProject: boolean;
    projectInfo?: { projectId?: string; projectName?: string; trimbleConnectLicenseId?: string };
    templateEstimateId?: string;
    customerForest: string;
  } }>()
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

export const createEstimateJob = createAction(
  '[Estimates] Create Estimate Job',
  props<{
    estimate: Estimate;
    isNewProject: boolean;
    projectInfo?: { projectId?: string; projectName?: string; trimbleConnectLicenseId?: string };
    userId?: string;
    templateEstimateId?: string;
    customerForestId?: string;
  }>()
);
export const createEstimateJobSuccess = createAction(
  '[Estimates] Create Estimate Job Success',
  props<{ createEstimateInformation: { success: boolean; estimate?: Estimate; errorMessage?: string } }>()
);
export const createEstimateJobFailed = createAction(
  '[Estimates] Create Estimate Job Failed',
  props<{ createEstimateInformation: { success: boolean; estimate?: Estimate; errorMessage?: string } }>()
);
export const openEstimateOnCreateSuccess = createAction('[Estimates] Open Estimate On Create Success');

export const setIsOnManageEstimate = createAction(
  '[Estimates] Set isOnManageEstimate',
  props<{ isOnManageEstimate: boolean }>()
);
