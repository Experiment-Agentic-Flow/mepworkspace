import { createFeatureSelector, createSelector } from "@ngrx/store";
import { ScheduleItemsState, SCHEDULEITEMS_FEATURE_KEY } from "./schedule-items.reducer";

const getScheduleItemsState = createFeatureSelector<ScheduleItemsState>(SCHEDULEITEMS_FEATURE_KEY);

const getScheduleitems = createSelector(
  getScheduleItemsState,
  (state: ScheduleItemsState) => state.scheduleItems
);

const getScheduleItemTypes = createSelector(
  getScheduleItemsState,
  (state: ScheduleItemsState) => state.scheduleItemTypes
);

export const scheduleItemsQuery = {
  getScheduleitems,
  getScheduleItemTypes,
};