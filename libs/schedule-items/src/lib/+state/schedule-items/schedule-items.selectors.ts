import { createFeatureSelector, createSelector } from "@ngrx/store";
import { ScheduleItemsState, SCHEDULEITEMS_FEATURE_KEY } from "./schedule-items.reducer";

const getScheduleItemsState = createFeatureSelector<ScheduleItemsState>(SCHEDULEITEMS_FEATURE_KEY);

const getScheduleItems = createSelector(
  getScheduleItemsState,
  (state: ScheduleItemsState) => state.scheduleItems
);

const getScheduleItemTypes = createSelector(
  getScheduleItemsState,
  (state: ScheduleItemsState) => state.scheduleItemTypes
);

const getUnassignedScheduleItems = createSelector(
  getScheduleItemsState,
  (state: ScheduleItemsState) => state.unassignedScheduleItems
);

const getUnassignedScheduleItemsLoaded = createSelector(
  getScheduleItemsState,
  (state: ScheduleItemsState) => state.unassignedScheduleItemsLoaded
);

const getOptimisticUpdates = createSelector(
  getScheduleItemsState,
  (state: ScheduleItemsState) => {
    return state.optimisticUpdateMap;
  }
);

export const scheduleItemsQuery = {
  getOptimisticUpdates,
  getScheduleItems,
  getScheduleItemTypes,
  getUnassignedScheduleItems,
  getUnassignedScheduleItemsLoaded
};