import { HcuiEstimateViewModel, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { createAction, props } from '@ngrx/store';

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

export const manageEstimateWithNewProject = createAction(
  '[Estimates] Manage Estimate With New Project',
  props<{ pendingEstimate: HcuiEstimateViewModel, pendingEstimateMode: PendingEstimateMode }>()
);

export const failedProjectCreationFromManageEstimate = createAction(
  '[Estimates] Failed Project Creation From Manage Estimate'
)

export const duplicateEstimate = createAction('[Estimates] Duplicate Estimate', props<{ estimateId: string }>());
export const duplicateEstimateSuccess = createAction(
  '[Estimates] Duplicate Estimate Success',
  props<{ estimateId: string }>()
);
export const duplicateEstimateFailed = createAction(
  '[Estimates] Duplicate Estimate Failed',
  props<{ errorMessage: string }>()
);

export const copyjobOrchestratorDisconnected = createAction('[Estimates] Copyjob Orchestrator Disconnected');
