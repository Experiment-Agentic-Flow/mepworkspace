import { createReducer, on } from '@ngrx/store';
import * as ModelsOrchestratorActions from './models-orchestrator.actions';

export interface ModelsOrchestratorState {
  hubConnected: boolean;
  modelConversionInProgress: boolean;
}

export const modelsOrchestratorInitialState: ModelsOrchestratorState = {
  modelConversionInProgress: false,
  hubConnected: false,
};

export const modelsOrchestratorReducer = createReducer<ModelsOrchestratorState>(
  modelsOrchestratorInitialState,
  on(ModelsOrchestratorActions.resetHubConnection, (state) => ({
    ...state,
    modelConversionInProgress: false,
    hubConnected: false,
  })),
  on(ModelsOrchestratorActions.hubConnectionCreated, (state) => ({
    ...state,
    hubConnected: true,
  })),
  on(ModelsOrchestratorActions.modelConversionStarted, (state, action) => ({
    ...state,
    modelConversionInProgress: action.message.status === 'Started' ? true : state.modelConversionInProgress,
  })),
  on(ModelsOrchestratorActions.modelConversionCompleted, (state) => ({
    ...state,
    modelConversionInProgress: false,
  })),
  on(ModelsOrchestratorActions.modelConversionFailed, (state) => ({
    ...state,
    modelConversionInProgress: false,
  })),
  on(ModelsOrchestratorActions.hubDisconnected, (state) => ({
    ...state,
    hubConnected: false,
    modelConversionInProgress: false,
  })),
  on(ModelsOrchestratorActions.hubError, (state) => ({
    ...state,
    modelConversionInProgress: false,
  }))
);