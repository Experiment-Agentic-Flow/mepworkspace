import { HcuiEstimate, HcuiEstimateViewModel, ManageEstimatePageFrom, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { createAction, props } from '@ngrx/store';

export const checkEstimatesWithoutProject = createAction('[Estimates] Check Estimates Without Project Id');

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

export const hasEstimatesWithoutProjectError = createAction('[Estimates] Check Estimates Without Project Id Failure', props<{ error: any }>());

export const loadEstimatesByProjectId = createAction('[Estimates] Load Estimates By ProjectId', props<{ projectId: string }>());

export const manageEstimateWithNewProject = createAction(
  '[Estimates] Manage Estimate With New Project',
  props<{ pendingEstimate: HcuiEstimateViewModel, pendingEstimateMode: PendingEstimateMode, managedEstimatePageFrom: ManageEstimatePageFrom }>()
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

//TODO: this is a hack to edit estimate from the all estimates page because EstimateInfo model is different from the Estimate model. this action should be removed in this refactor HON-25732.
export const manageEstimate = createAction('[Estimates] Manage Estimate', props<{ id: string }>());
//TODO: this is a hack to edit estimate from the all estimates page because EstimateInfo model is different from the Estimate model. this action should be removed in this refactor HON-25732.
export const manageEstimateSuccess = createAction('[Estimates] Manage Estimate Success', props<{ managedEstimate: Estimate }>());
//TODO: this is a hack to edit estimate from the all estimates page because EstimateInfo model is different from the Estimate model. this action should be removed in this refactor HON-25732.
export const manageEstimateFailure = createAction('[Estimates] Manage Estimate Failure', props<{ error: any }>());
//TODO: this is a hack to edit estimate from the all estimates page because EstimateInfo model is different from the Estimate model. this action should be removed in this refactor HON-25732.
export const clearManagedEstimate = createAction('[Estimates] Clear Managed Estimate');
//TODO: this is a hack to edit estimate from the all estimates page because EstimateInfo model is different from the  Estimate model. this action should be removed in this refactor HON-25732.
export const editEstimateFromAllEstimatesPage = createAction('[Estimates] Edit Estimate From All Estimates Page', props<{ estimate: Estimate }>());
//TODO: this is a hack to edit estimate from the all estimates page because EstimateInfo model is different from the Estimate model. this action should be removed in this refactor HON-25732.
export const editEstimateFromAllEstimatesPageSuccess = createAction('[Estimates] Edit Estimate From All Estimates Page Success', props<{ estimate: HcuiEstimate }>());
//TODO: this is a hack to edit estimate from the all estimates page because EstimateInfo model is different from the Estimate model. this action should be removed in this refactor HON-25732.
export const editEstimateFromAllEstimatesPageFailure = createAction('[Estimates] Edit Estimate From All Estimates Page Failure', props<{ error: any }>());

export const getEstimateData = createAction('[Estimates] Get Estimate Data', props<{ id: string }>());

export const getEstimateDataSuccess = createAction('[Estimates] Get Estimate Data Success', props<{ estimate: Estimate }>());

export const getEstimateDataFailure = createAction('[Estimates] Get Estimate Data Failure', props<{ error: any }>());
