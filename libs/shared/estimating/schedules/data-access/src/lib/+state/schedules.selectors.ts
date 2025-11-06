import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SCHEDULES_FEATURE_KEY, SchedulesState } from './schedules.reducer';

export const getSchedulesState = createFeatureSelector<SchedulesState>(SCHEDULES_FEATURE_KEY);

const getShowAISchedulesPreviewPanel = createSelector(getSchedulesState, (state) => state.showAISchedulesPreviewPanel);
const getAiSelectedDrawing = createSelector(getSchedulesState, (state) => state.aiSelectedDrawing);
const getAiSchedules = createSelector(getSchedulesState, (state) => state.aiSchedules);
const getAiSchedulesInProgress = createSelector(getSchedulesState, (state) => state.aiSchedulesInProgress);

export const aiDesignationsQuery = {
  getShowAISchedulesPreviewPanel,
  getAiSelectedDrawing,
  getAiSchedules,
  getAiSchedulesInProgress,
};
