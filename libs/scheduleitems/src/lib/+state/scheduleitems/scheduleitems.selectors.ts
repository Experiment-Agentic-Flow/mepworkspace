import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SCHEDULEITEMS_FEATURE_KEY, ScheduleitemsState } from './scheduleitems.reducer';

// Lookup the 'Scheduleitems' feature state managed by NgRx
const getScheduleItemsState = createFeatureSelector<ScheduleitemsState>(SCHEDULEITEMS_FEATURE_KEY);

const getLoaded = createSelector(
  getScheduleItemsState,
  (state: ScheduleitemsState) => state.loaded
);
const getError = createSelector(
  getScheduleItemsState,
  (state: ScheduleitemsState) => state.error
);

const getAllScheduleitems = createSelector(
  getScheduleItemsState,
  getLoaded,
  (state: ScheduleitemsState, isLoaded) => {
    return isLoaded ? state.scheduleItems : [];
  }
);

const getScheduleItemTypes = createSelector(
  getScheduleItemsState,
  getLoaded,
  (state: ScheduleitemsState, isLoaded) => {
    return isLoaded ? state.scheduleItemTypes : [];
  }
);

export const scheduleitemsQuery = {
  getLoaded,
  getError,
  getAllScheduleitems,
  getScheduleItemTypes,
};
