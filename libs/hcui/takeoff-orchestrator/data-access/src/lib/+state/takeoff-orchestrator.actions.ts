import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { createAction, props, union } from '@ngrx/store';

export const TakeoffOrchestratorConnected = createAction('[TakeoffOrchestrator] Takeoff Orchestrator Connected');

export const TakeoffOrchestratorDisconnected = createAction('[TakeoffOrchestrator] Takeoff Orchestrator Disconnected');

export const TakeoffCreated = createAction(
  '[TakeoffOrchestrator] Takeoff Created',
  props<{
    takeoffInformation: { estimateLineItem: EstimateLineItem; annotationGroup: AnnotationGroup; };
  }>()
);

export const TakeoffError = createAction(
  '[TakeoffOrchestrator] Takeoff Error',
  props<{
    takeoffInformation: { estimateLineItem: EstimateLineItem; annotationGroup: AnnotationGroup; error: { status: number } };
  }>()
);

const takeoffOrchestratorActions = union({
  TakeoffOrchestratorConnected,
  TakeoffOrchestratorDisconnected,
  TakeoffCreated,
  TakeoffError
});

export type TakeoffOrchestratorActions = typeof takeoffOrchestratorActions;
