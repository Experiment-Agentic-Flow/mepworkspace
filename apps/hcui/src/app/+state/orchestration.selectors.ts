import { orchestrationFeatureKey } from './orchestration.reducer';
import { OrchestrationState } from './orchestration.reducer';
import { createFeatureSelector, createSelector } from '@ngrx/store';

const getOrchestrationState = createFeatureSelector<OrchestrationState>(orchestrationFeatureKey);
const getActionsWithFeatureFlag = createSelector(getOrchestrationState, (state) => state.actionsWithFeatureFlag);

export const orchestrationQuery = {
  getOrchestrationState,
  getActionsWithFeatureFlag
};
