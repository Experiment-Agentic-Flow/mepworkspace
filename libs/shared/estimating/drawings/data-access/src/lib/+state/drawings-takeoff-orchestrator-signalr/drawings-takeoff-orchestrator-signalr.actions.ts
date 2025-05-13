import { createAction, props, union } from '@ngrx/store';

export const createTakeoffHubConnection = createAction(
  '[Drawings TakeoffOrchestrator] Takeoff Orchestrator Hub Created',
  props<{
    estimateId: string;
    userId: string;
    transactionId: string;
  }>()
);

export const disconnectTakeoffHub = createAction(
  '[Drawings TakeoffOrchestrator] Takeoff Orchestrator Hub Disconnected',
  props<{
    estimateId: string;
    userId: string;
    transactionId: string;
  }>()
);

const drawingsTakeoffOrchestratorSignalR = union({
  createTakeoffHubConnection,
  disconnectTakeoffHub,
});

export type drawingsTakeoffOrchestratorSignalRActions = typeof drawingsTakeoffOrchestratorSignalR;
