import { HcuiEstimate, HcuiEstimateViewModel, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { createAction, props } from '@ngrx/store';

export const createEstimateWithWbs = createAction(
  '[Estimate] Create Wbs For Estimate',
  props<{ estimate: HcuiEstimateViewModel }>()
);

export const failedEstimateWithWbsCreation = createAction(
  '[Estimate] Create Wbs For Estimate Failed');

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

export const loadEstimatesByProjectId = createAction('[Estimates] Load Estimates By ProjectId', props<{ projectId: string }>());

export const manageEstimateWithNewProject = createAction(
  '[Estimates] Manage Estimate With New Project',
  props<{ pendingEstimate: HcuiEstimateViewModel; pendingEstimateMode: PendingEstimateMode }>()
);

export const failedProjectCreationFromManageEstimate = createAction(
  '[Estimates] Failed Project Creation From Manage Estimate'
);

export const duplicateEstimate = createAction(
  '[Estimates] Duplicate Estimate',
  props<{
    estimateIdToCopyFrom: string;
    estimate: Estimate;
    isNewProject: boolean;
    projectInfo?: { projectId?: string; projectName?: string; trimbleConnectLicenseId?: string };
    userId?: string;
  }>()
);
export const duplicateEstimateSuccess = createAction(
  '[Estimates] Duplicate Estimate Success',
  props<{ duplicateEstimateInformation: { success: boolean; estimate?: Estimate; errorMessage?: string } }>()
);
export const duplicateEstimateFailed = createAction(
  '[Estimates] Duplicate Estimate Failed',
  props<{ duplicateEstimateInformation: { success: boolean; estimate?: Estimate; errorMessage?: string } }>()
);

export const copyjobOrchestratorDisconnected = createAction('[Estimates] Copyjob Orchestrator Disconnected');

export const setIsOnManageEstimate = createAction(
  '[Estimates] Set isOnManageEstimate',
  props<{ isOnManageEstimate: boolean }>()
);

export const addProjectDetailsToEditedEstimate = createAction(
  '[Estimates] Add Project Details To Edited Estimate',
  props<{ estimate: HcuiEstimate }>()
);
