import { createAction, props, union } from "@ngrx/store";

export const createTakeoffHubConnection = createAction(
  "[Drawings TakeoffOrchestrator signalR] createHub",
  props<{
   estimateId: string;
   userId: string;
   transactionId: string;
  }>()
);

export const disconnectTakeoffHub = createAction(
  "[Drawings TakeoffOrchestrator signalR] disconnectHub",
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