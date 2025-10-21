import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ASSEMBLIES_FEATURE_KEY, AssembliesState } from '../assemblies.reducer';

const getAssembliesState = createFeatureSelector<AssembliesState>(ASSEMBLIES_FEATURE_KEY);
const getShowAISchedulesPreviewPanel = createSelector(getAssembliesState, (state) => state.showAISchedulesPreviewPanel);
const getAiSelectedDrawing = createSelector(getAssembliesState, (state) => state.aiSelectedDrawing);
const getAiSchedules = createSelector(getAssembliesState, (state) => state.aiSchedules);
const getAiSchedulesInProgress = createSelector(getAssembliesState, (state) => state.aiSchedulesInProgress);

export const aiDesignationsQuery = {
  getShowAISchedulesPreviewPanel,
  getAiSelectedDrawing,
  getAiSchedules,
  getAiSchedulesInProgress,
};
