import { createAction, props } from "@ngrx/store";

export enum ModelsOrchestratorActionTypes {
    CreateHubConnection= '[Models] Create SignalR Hub Connection',
    HubConnectionCreated= '[Models] SignalR Hub Connection Created',
    DisconnectHubConnection= '[Models] Disconnect SignalR Hub Connection',
    HubConnectionDisconnected= '[Models] SignalR Hub Connection Disconnected',
    HubError = '[Models] SignalR Hub Error',
    ReceiveModelUpdate = '[Models] Receive Model Update',
    RequestModelUpdate = '[Models] Request Model Update',
}

export const createHubConnection = createAction(ModelsOrchestratorActionTypes.CreateHubConnection, props<{ estimateId: string }>());
export const hubConnectionCreated = createAction(ModelsOrchestratorActionTypes.HubConnectionCreated);
export const disconnectHubConnection = createAction(ModelsOrchestratorActionTypes.DisconnectHubConnection, props<{ estimateId: string }>());
export const hubConnectionDisconnected = createAction(ModelsOrchestratorActionTypes.HubConnectionDisconnected);
export const hubError = createAction(ModelsOrchestratorActionTypes.HubError, props<{ error: string }>());
export const receiveModelUpdate = createAction(ModelsOrchestratorActionTypes.ReceiveModelUpdate, props<{ modelData: any }>());
export const requestModelUpdate = createAction(ModelsOrchestratorActionTypes.RequestModelUpdate, props<{ modelId: string }>());
