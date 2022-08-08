import { TakeoffOrchestratorState, TAKEOFFORCHESTRATOR_KEY } from './takeoff-orchestrator.reducer';
import { createFeatureSelector, createSelector } from '@ngrx/store';

export const getTakeoffOrchestratorState = createFeatureSelector<TakeoffOrchestratorState>(TAKEOFFORCHESTRATOR_KEY);

export const getHub = createSelector(getTakeoffOrchestratorState, (state: TakeoffOrchestratorState) =>
  state.hub
);
