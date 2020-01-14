import {createAction, union} from '@ngrx/store';
import { ScheduleItem, ScheduleItemType } from '../../models/scheduleitem.model';

export const unloadScheduleItems = createAction(
  '[ScheduleItems] UnLoad ScheduleItems',
);

export const loadScheduleItems = createAction(
  '[ScheduleItems] Load ScheduleItems',
);

export const scheduleItemsLoadSuccess = createAction(
  '[Scheduleitems] ScheduleItems Load Success',
  (payload: ScheduleItem[]) => ({payload})
);

export const scheduleItemsLoadError = createAction(
  '[Scheduleitems] ScheduleItems Load Error',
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

const allScheduleItemActions = union({
  unloadScheduleItems,
  loadScheduleItems,
  scheduleItemsLoadSuccess,
  scheduleItemsLoadError,
  loadScheduleItemTypes,
  scheduleItemTypesLoadSuccess,
  scheduleItemTypesLoadError
});

export type ScheduleItemsActionsUnion = typeof allScheduleItemActions;