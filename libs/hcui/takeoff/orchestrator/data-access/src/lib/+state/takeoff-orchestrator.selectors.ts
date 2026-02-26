import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TAKEOFFORCHESTRATOR_KEY, TakeoffOrchestratorState } from './takeoff-orchestrator.reducer';

export const getTakeoffOrchestratorState = createFeatureSelector<TakeoffOrchestratorState>(TAKEOFFORCHESTRATOR_KEY);

export const getUnlinkSuccessResult = createSelector(
  getTakeoffOrchestratorState,
  (state: TakeoffOrchestratorState) => state.unlinkInformation?.success
);

export const getUnlinkErrorInformation = createSelector(
  getTakeoffOrchestratorState,
  (state: TakeoffOrchestratorState) => state.unlinkErrorInformation
);

export const getLinkSuccessResult = createSelector(
  getTakeoffOrchestratorState,
  (state: TakeoffOrchestratorState) => state.linkInformation
);

export const getLinkErrorInformation = createSelector(
  getTakeoffOrchestratorState,
  (state: TakeoffOrchestratorState) => state.linkErrorInformation
);

export const getDeleteTakeoffSuccessResult = createSelector(
  getTakeoffOrchestratorState,
  (state: TakeoffOrchestratorState) => state.deleteTakeoffInformation?.success
);

export const getDeleteTakeoffInformation = createSelector(
  getTakeoffOrchestratorState,
  (state: TakeoffOrchestratorState) => state.deleteTakeoffInformation
);

export const getDeleteErrorInformation = createSelector(
  getTakeoffOrchestratorState,
  (state: TakeoffOrchestratorState) => state.deleteErrorInformation
);

export const getTakeoffAnnotationGroups = createSelector(
  getTakeoffOrchestratorState,
  (state: TakeoffOrchestratorState) => state.takeoffAnnotationGroups
);

export const takeoffOrchestratorQuery = {
  getUnlinkSuccessResult,
  getUnlinkErrorInformation,
  getLinkSuccessResult,
  getDeleteTakeoffSuccessResult,
  getLinkErrorInformation,
  getDeleteErrorInformation,
  getDeleteTakeoffInformation,
  getTakeoffAnnotationGroups,
};
