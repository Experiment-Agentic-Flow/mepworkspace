import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { createAction, props, union } from '@ngrx/store';

export const takeoffOrchestratorConnected = createAction('[TakeoffOrchestrator] Takeoff Orchestrator Connected');

export const takeoffOrchestratorDisconnected = createAction('[TakeoffOrchestrator] Takeoff Orchestrator Disconnected');

export const takeoffCreated = createAction(
  '[TakeoffOrchestrator] Takeoff Created',
  props<{
    takeoffInformation: { estimateLineItems: EstimateLineItem[]; annotationGroup: AnnotationGroup };
  }>()
);

export const takeoffError = createAction(
  '[TakeoffOrchestrator] Takeoff Error',
  props<{
    takeoffErrorInformation: { descriptionNotUniqueError?: boolean; errorMessage?: string };
  }>()
);

export const saveTakeoff = createAction(
  '[TakeoffOrchestrator] Save Takeoff',
  props<{ lineItems: EstimateLineItem[]; annotationGroup: AnnotationGroup }>()
);

const takeoffOrchestratorActions = union({
  takeoffOrchestratorConnected,
  takeoffOrchestratorDisconnected,
  takeoffCreated,
  takeoffError,
  saveTakeoff,
});

export type TakeoffOrchestratorActions = typeof takeoffOrchestratorActions;
