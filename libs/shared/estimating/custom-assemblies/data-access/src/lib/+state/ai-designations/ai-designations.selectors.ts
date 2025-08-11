import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ASSEMBLIES_FEATURE_KEY, AssembliesState } from '../assemblies.reducer';

const getAssembliesState = createFeatureSelector<AssembliesState>(ASSEMBLIES_FEATURE_KEY);

const getAISchedules = createSelector(getAssembliesState, (state) => state.aiSchedules);
const getShowAISchedulesPreviewPanel = createSelector(getAssembliesState, (state) => state.showAISchedulesPreviewPanel);
const getAiSelectedDrawing = createSelector(getAssembliesState, (state) => state.aiSelectedDrawing);
const getAiDesignationsOrchestrationRequest = createSelector(getAssembliesState, (state) => state.aiDesignationsOrchestrationRequest);
const getAiSchedules = createSelector(getAssembliesState, (state) => state.aiSchedules);

export const aiDesignationsQuery = {
  getAISchedules,
  getShowAISchedulesPreviewPanel,
  getAiSelectedDrawing,
  getAiDesignationsOrchestrationRequest,
  getAiSchedules,
};
