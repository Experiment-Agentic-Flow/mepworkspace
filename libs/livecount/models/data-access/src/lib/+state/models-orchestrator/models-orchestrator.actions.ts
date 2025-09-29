import { createAction, props } from '@ngrx/store';
import { ModelComversionResponse } from '@hcworkspace/livecount/models/model';

export enum ModelsOrchestratorActionTypes {
  CreateHubConnection = '[Models] Create SignalR Hub Connection',
  HubConnected = '[Models] SignalR Hub Connection Created',
  DisconnectHubConnection = '[Models] Disconnect SignalR Hub Connection',
  HubDisconnected = '[Models] SignalR Hub Disconnected',
  HubError = '[Models] SignalR Hub Error',
  ResetHubConnection = '[Models] Reset Hub Connection',
  ModelConversionStarted = '[Models] Model Conversion Started',
  ModelConversionCompleted = '[Models] Model Conversion Completed',
  ModelConversionFailed = '[Models] Model Conversion Failed',
}

export const createHubConnection = createAction(ModelsOrchestratorActionTypes.CreateHubConnection);
export const hubConnectionCreated = createAction(ModelsOrchestratorActionTypes.HubConnected);
export const disconnectHubConnection = createAction(ModelsOrchestratorActionTypes.DisconnectHubConnection);
export const hubDisconnected = createAction(ModelsOrchestratorActionTypes.HubDisconnected);
export const hubError = createAction(ModelsOrchestratorActionTypes.HubError, props<{ error: string }>());
export const resetHubConnection = createAction(ModelsOrchestratorActionTypes.ResetHubConnection);
export const modelConversionStarted = createAction(
  ModelsOrchestratorActionTypes.ModelConversionStarted,
  props<{ message: { status: string; progress: string } }>()
);
export const modelConversionCompleted = createAction(
  ModelsOrchestratorActionTypes.ModelConversionCompleted,
  props<{ message: ModelComversionResponse }>()
);
export const modelConversionFailed = createAction(
  ModelsOrchestratorActionTypes.ModelConversionFailed,
  props<{ message: any }>()
);