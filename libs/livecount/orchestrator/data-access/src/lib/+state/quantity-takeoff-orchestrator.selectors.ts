// Selectors skeleton
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { QuantityTakeoffOrchestratorState } from './quantity-takeoff-orchestrator.reducer';

export const selectQuantityTakeoffOrchestratorState = createFeatureSelector<QuantityTakeoffOrchestratorState>('quantityTakeoffOrchestrator');

export const selectDummy = createSelector(
  selectQuantityTakeoffOrchestratorState,
  (state) => state.dummy
);
