import { createReducer, on } from '@ngrx/store';
import * as ModelsOrchestratorActions from './models-orchestrator.actions';

export interface ModelsOrchestratorState {
  hubConnected: boolean;
}

export const modelsOrchestratorInitialState: ModelsOrchestratorState = {
  hubConnected: false,
};

export const modelsOrchestratorReducer = createReducer<ModelsOrchestratorState>(
  modelsOrchestratorInitialState,
  on(ModelsOrchestratorActions.resetHubConnection, (state) => ({
    ...state,
    hubConnected: false,
  })),
  on(ModelsOrchestratorActions.hubConnectionCreated, (state) => ({
    ...state,
    hubConnected: true,
  })),
  on(ModelsOrchestratorActions.hubDisconnected, (state) => ({
    ...state,
    hubConnected: false,
  }))
);