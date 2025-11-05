import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SCHEDULES_FEATURE_KEY, SchedulesState } from './schedules.reducer';

export const getSchedulesState = createFeatureSelector<SchedulesState>(SCHEDULES_FEATURE_KEY);

export const getSchedules = createSelector(
  getSchedulesState,
  (state) => state.schedules
);

export const getSelectedScheduleId = createSelector(
  getSchedulesState,
  (state) => state.selectedScheduleId
);

export const getSelectedSchedule = createSelector(
  getSchedules,
  getSelectedScheduleId,
  (schedules, selectedId) => 
    selectedId ? schedules.find(schedule => schedule.id === selectedId) : null
);

export const getSchedulesLoading = createSelector(
  getSchedulesState,
  (state) => state.loading
);

export const getSchedulesError = createSelector(
  getSchedulesState,
  (state) => state.error
);