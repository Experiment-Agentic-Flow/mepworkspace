import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SCHEDULEITEMS_FEATURE_KEY, ScheduleitemsState } from './scheduleitems.reducer';

// Lookup the 'Scheduleitems' feature state managed by NgRx
const getScheduleitemsState = createFeatureSelector<ScheduleitemsState>(SCHEDULEITEMS_FEATURE_KEY);

const getLoaded = createSelector(
  getScheduleitemsState,
  (state: ScheduleitemsState) => state.loaded
);
const getError = createSelector(
  getScheduleitemsState,
  (state: ScheduleitemsState) => state.error
);

const getAllScheduleitems = createSelector(
  getScheduleitemsState,
  getLoaded,
  (state: ScheduleitemsState, isLoaded) => {
    return isLoaded ? state.scheduleItems : [];
  }
);

const getSelectedId = createSelector(
  getScheduleitemsState,
  (state: ScheduleitemsState) => state.selectedId
);

const getSelectedScheduleitems = createSelector(
  getAllScheduleitems,
  getSelectedId,
  (scheduleitems, id) => {
    const result = scheduleitems.find(it => it['id'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

export const scheduleitemsQuery = {
  getLoaded,
  getError,
  getAllScheduleitems,
  getSelectedScheduleitems
};
