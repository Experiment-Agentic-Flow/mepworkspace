import { createSelector } from '@ngrx/store';
import { getModelOrchestratorState } from '../models.selectors';

export const getHubConnectionStatus = createSelector(
  getModelOrchestratorState,
  (state) => state.hubConnected
);

export const isModelConversionInProgress = createSelector(
  getModelOrchestratorState,
  (state) => state.modelConversionInProgress
);

export const ModelsOrchestratorQuery = {
  getHubConnectionStatus,
  isModelConversionInProgress,
};