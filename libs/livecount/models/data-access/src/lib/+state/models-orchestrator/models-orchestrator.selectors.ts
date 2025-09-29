// Selectors skeleton
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ModelsOrchestratorState } from './models-orchestrator.reducer';

export const selectModelsOrchestratorState = createFeatureSelector<ModelsOrchestratorState>('ModelsOrchestrator');

export const selectDummy = createSelector(
  selectModelsOrchestratorState,
  (state) => state.dummy
);
