import { createAction, props, union } from '@ngrx/store';

export const TakeoffOrchestratorConnected = createAction('[TakeoffOrchestrator] Takeoff Orchestrator Connected');

export const TakeoffOrchestratorDisconnected = createAction('[TakeoffOrchestrator] Takeoff Orchestrator Disconnected');

export const TakeoffCreated = createAction(
  '[TakeoffOrchestrator] Takeoff Created',
  props<{ itemDescription: string }>()
);

const takeoffOrchestratorActions = union({
  TakeoffOrchestratorConnected,
  TakeoffOrchestratorDisconnected,
  TakeoffCreated
})

export type TakeoffOrchestratorActions = typeof takeoffOrchestratorActions;
