import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SCHEDULES_FEATURE_KEY, SchedulesState } from './schedules.reducer';

export const getSchedulesState = createFeatureSelector<SchedulesState>(SCHEDULES_FEATURE_KEY);

const getShowAISchedulesPreviewPanel = createSelector(getSchedulesState, (state) => state.showAISchedulesPreviewPanel);
const getAiSelectedDrawing = createSelector(getSchedulesState, (state) => state.aiSelectedDrawing);
const getAiSchedules = createSelector(getSchedulesState, (state) => state.aiSchedules);
const getAiSchedulesCreated = createSelector(getSchedulesState, (state) => state.aiSchedulesCreated);
const getAiSchedulesInProgress = createSelector(getSchedulesState, (state) => state.aiSchedulesInProgress);
const getCurrentSchedule = createSelector(getSchedulesState, (state) => state.currentSchedule);
const getForceUniqueScheduleNames = createSelector(getSchedulesState, (state) => state.forceUniqueScheduleNames);

export const schedulesQuery = {
  getShowAISchedulesPreviewPanel,
  getAiSelectedDrawing,
  getAiSchedules,
  getAiSchedulesCreated,
  getAiSchedulesInProgress,
  getCurrentSchedule,
  getForceUniqueScheduleNames,
};
