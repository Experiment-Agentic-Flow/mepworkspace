import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SCHEDULES_FEATURE_KEY, SchedulesState } from './schedules.reducer';

export const getSchedulesState = createFeatureSelector<SchedulesState>(SCHEDULES_FEATURE_KEY);

const getShowAISchedulesPreviewPanel = createSelector(getSchedulesState, (state) => state.showAISchedulesPreviewPanel);
const getAiSelectedDrawing = createSelector(getSchedulesState, (state) => state.aiSelectedDrawing);
const getAiSchedulesPending = createSelector(getSchedulesState, (state) => state.aiSchedulesPending);
const getAiSchedulesCreated = createSelector(getSchedulesState, (state) => state.aiSchedulesCreated);
const getAiSchedulesInProgress = createSelector(getSchedulesState, (state) => state.aiSchedulesInProgress);
const getCurrentSchedule = createSelector(getSchedulesState, (state) => state.currentSchedule);
const getLoadedSchedules = createSelector(getSchedulesState, (state) => state.loadedSchedules);
const getSchedulesLoaded = createSelector(getSchedulesState, (state) => state.schedulesLoaded);
const getLoadingInProgress = createSelector(getSchedulesState, (state) => state.loadingInProgress);

export const schedulesQuery = {
  getShowAISchedulesPreviewPanel,
  getAiSelectedDrawing,
  getAiSchedulesPending,
  getAiSchedulesCreated,
  getAiSchedulesInProgress,
  getCurrentSchedule,
  getLoadedSchedules,
  getSchedulesLoaded,
  getLoadingInProgress,
};
