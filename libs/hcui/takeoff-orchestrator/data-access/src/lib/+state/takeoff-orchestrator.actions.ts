import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { createAction, props, union } from '@ngrx/store';

export const takeoffOrchestratorConnected = createAction('[TakeoffOrchestrator] Takeoff Orchestrator Connected');

export const takeoffOrchestratorDisconnected = createAction('[TakeoffOrchestrator] Takeoff Orchestrator Disconnected');

export const takeoffCreated = createAction(
  '[TakeoffOrchestrator] Takeoff Created',
  props<{
    takeoffInformation: { estimateLineItem: EstimateLineItem; annotationGroup: AnnotationGroup };
  }>()
);

export const takeoffError = createAction(
  '[TakeoffOrchestrator] Takeoff Error',
  props<{
    takeoffErrorInformation: { descriptionNotUniqueError?: boolean; isAssembly: boolean; isAutomaticFitting: boolean };
  }>()
);

const takeoffOrchestratorActions = union({
  takeoffOrchestratorConnected,
  takeoffOrchestratorDisconnected,
  takeoffCreated,
  takeoffError,
});

export type TakeoffOrchestratorActions = typeof takeoffOrchestratorActions;
