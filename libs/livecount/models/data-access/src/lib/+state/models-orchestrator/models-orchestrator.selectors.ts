import { createSelector } from '@ngrx/store';
import { getModelOrchestratorState } from '../models.selectors';

export const getHubConnectionStatus = createSelector(
  getModelOrchestratorState,
  (state) => state.hubConnected
);

export const ModelsOrchestratorQuery = {
  getHubConnectionStatus,
};