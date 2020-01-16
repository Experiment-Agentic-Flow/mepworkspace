import {createAction, union} from '@ngrx/store';
import { ScheduleItem, ScheduleItemType } from '../../models/schedule-item.model';

export const unloadScheduleItems = createAction(
  '[ScheduleItems] UnLoad ScheduleItems',
);

export const loadScheduleItems = createAction(
  '[ScheduleItems] ScheduleItems Load',
);

export const scheduleItemsLoadSuccess = createAction(
  '[ScheduleItems] ScheduleItems Load Success',
  (payload: ScheduleItem[]) => ({payload})
);

export const scheduleItemsLoadError = createAction(
  '[ScheduleItems] ScheduleItems Load Error',
  (payload: any) => ({payload})
);

export const loadScheduleItemTypes = createAction(
  '[ScheduleItems] Load ScheduleItemTypes',
);

export const scheduleItemTypesLoadSuccess = createAction(
  '[ScheduleItems] ScheduleItemTypes Load Success',
  (payload: ScheduleItemType[]) => ({ payload })
);

export const scheduleItemTypesLoadError = createAction(
  '[ScheduleItems] ScheduleItemTypes Load Error',
);

export const saveScheduleItem = createAction(
  '[ScheduleItems] ScheduleItem Save',
  (payload: ScheduleItem) => ({ payload })
);

export const saveScheduleItemSuccess = createAction(
  '[ScheduleItems] ScheduleItem Save Success',
  (payload: ScheduleItem) => ({ payload })
);

export const saveScheduleItemError = createAction(
  '[ScheduleItems] ScheduleItem Save Error',
  (payload: any) => ({ payload })
);

const allScheduleItemActions = union({
  unloadScheduleItems,
  loadScheduleItems,
  scheduleItemsLoadSuccess,
  scheduleItemsLoadError,
  loadScheduleItemTypes,
  scheduleItemTypesLoadSuccess,
  scheduleItemTypesLoadError,
  saveScheduleItem,
  saveScheduleItemSuccess,
  saveScheduleItemError
});

export type ScheduleItemsActionsUnion = typeof allScheduleItemActions;