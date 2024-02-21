import { HcuiEstimateViewModel, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { createAction, props } from '@ngrx/store';

export const checkEstimatesWithoutProject = createAction('[Estimates] Check Estimates Without Project Id');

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

export const hasEstimatesWithoutProjectError = createAction('[Estimates] Check Estimates Without Project Id Failure', props<{ error: any }>());

export const loadEstimatesByProjectId = createAction('[Estimates] Load Estimates By ProjectId', props<{ projectId: string }>());

export const manageEstimateWithNewProject = createAction(
  '[Estimates] Manage Estimate With New Project',
  props<{ pendingEstimate: HcuiEstimateViewModel, pendingEstimateMode: PendingEstimateMode }>()
);

export const setHasEstimatesWithoutProject = createAction('[Estimates] Set Has Estimates Without Project Id', props<{ hasEstimatesWithoutProject: boolean }>());

export const failedProjectCreationFromManageEstimate = createAction(
  '[Estimates] Failed Project Creation From Manage Estimate'
)

export const duplicateEstimate = createAction(
  '[Estimates] Duplicate Estimate',
  props<{
    estimateIdToCopyFrom: string,
    estimate: Estimate,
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

export const loadCustomerEstimates = createAction(
  '[Estimates] Load Customer Estimates',
  props<{ userProjects }>()
);

export const loadCustomerEstimatesSuccess = createAction(
  '[Estimates] Load Customer Estimates Success',
  props<{ allEstimates: EstimateInfo[] }>()
);

export const loadCustomerEstimatesFailed = createAction(
  '[Estimates] Load Customer Estimates Failed',
  props<{ errorMessage: string }>()
);

export const loadAllEstimateData = createAction('[Estimates] Load All Estimate Data', props<{ id: string }>());

export const loadAllEstimateDataSuccess = createAction('[Estimates] Load All Estimate Data Success', props<{ estimate: Estimate }>());

export const loadAllEstimateDataFailure = createAction('[Estimates] Load All Estimate Data Failure', props<{ error: any }>());
