import { createAction } from '@ngrx/store';

export enum ModelsOrchestratorActionTypes {
  CreateHubConnection = '[Models Orchestrator] Create Hub Connection',
  DisconnectHubConnection = '[Models Orchestrator] Disconnect Hub Connection',
}

export const createHubConnection = createAction(ModelsOrchestratorActionTypes.CreateHubConnection);
export const disconnectHubConnection = createAction(ModelsOrchestratorActionTypes.DisconnectHubConnection);