import { TakeoffOrchestratorState, TAKEOFFORCHESTRATOR_KEY } from './takeoff-orchestrator.reducer';
import { createFeatureSelector, createSelector } from '@ngrx/store';

export const getTakeoffOrchestratorState = createFeatureSelector<TakeoffOrchestratorState>(TAKEOFFORCHESTRATOR_KEY);

export const getUnlinkSuccessResult = createSelector(
  getTakeoffOrchestratorState,
  (state: TakeoffOrchestratorState) => state.unlinkInformation?.success
);

export const getDeleteSuccessResult = createSelector(
  getTakeoffOrchestratorState,
  (state: TakeoffOrchestratorState) => state.deleteInformation?.success
);

export const takeoffOrchestratorQuery = {
  getUnlinkSuccessResult,
  getDeleteSuccessResult
};
