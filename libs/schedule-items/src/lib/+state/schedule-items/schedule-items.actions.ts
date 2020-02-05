import {createAction, union} from '@ngrx/store';
import { ScheduleItem } from '../../models/schedule-item.model';
import { ScheduleItemType } from '../../models/schedule-item-type.model';
import { PickListViewModel } from '../../models/picklist.model';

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

export const resetUnassignedScheduleItems = createAction(
  '[ScheduleItems] Reset UnassignedScheduleItems',
);

export const loadUnassignedScheduleItems = createAction(
  '[ScheduleItems] Load UnassignedScheduleItems',
);

export const unassignedScheduleItemsLoadSuccess = createAction(
  '[ScheduleItems] UnassignedScheduleItems Load Success',
  (payload: PickListViewModel[]) => ({ payload })
);

export const unassignedScheduleItemsLoadError = createAction(
  '[ScheduleItems] UnassignedScheduleItems Load Error',
  (payload: any) => ({ payload })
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
  (payload: any) => ({ payload })
);

export const addScheduleItemOptimistic = createAction(
  '[ScheduleItems] ScheduleItem Add Optimistic',
  (payload: ScheduleItem) => ({ payload })
);

export const addScheduleItem = createAction(
  '[ScheduleItems] ScheduleItem Add',
  (payload: ScheduleItem) => ({ payload })
);

export const addScheduleItemSuccess = createAction(
  '[ScheduleItems] ScheduleItem Add Success',
  (payload: ScheduleItem) => ({ payload })
);

export const addScheduleItemError = createAction(
  '[ScheduleItems] ScheduleItem Add Error',
  (payload: any) => ({ payload })
);

export const addScheduleItemUndo = createAction(
  '[ScheduleItems] ScheduleItem Add Undo',
  (payload: ScheduleItem) => ({ payload })
);

export const saveScheduleItemOptimistic = createAction(
  '[ScheduleItems] ScheduleItem Save Optimistic',
  (payload: ScheduleItem) => ({ payload })
);

export const saveScheduleItem = createAction(
  '[ScheduleItems] ScheduleItem Save',
  (payload: ScheduleItem) => ({ payload })
);

export const saveScheduleItemSuccess = createAction(
  '[ScheduleItems] ScheduleItem Save Success',
  (payload: string) => ({ payload })
);

export const saveScheduleItemError = createAction(
  '[ScheduleItems] ScheduleItem Save Error',
  (payload: any) => ({ payload })
);

export const saveScheduleItemUndo = createAction(
  '[ScheduleItems] ScheduleItem Save Undo',
  (payload: any) => ({ payload })
);

export const addScheduleItemTypeOptimistic = createAction(
  '[ScheduleItems] ScheduleItemType Add Optimistic',
  (payload: ScheduleItemType) => ({ payload })
);

export const addScheduleItemType = createAction(
  '[ScheduleItems] ScheduleItemType Add',
  (payload: ScheduleItemType) => ({ payload })
);

export const addScheduleItemTypeSuccess = createAction(
  '[ScheduleItems] ScheduleItemType Add Success',
  (payload: ScheduleItemType) => ({ payload })
);

export const addScheduleItemTypeUndo = createAction(
  '[ScheduleItems] ScheduleItemType Add Undo',
  (payload: ScheduleItemType) => ({ payload })
);

export const deleteScheduleItemOptimistic = createAction(
  '[ScheduleItems] ScheduleItem Delete Optimistic',
  (payload: ScheduleItem) => ({ payload })
);

export const deleteScheduleItem = createAction(
  '[ScheduleItems] ScheduleItem Delete',
  (payload: ScheduleItem) => ({ payload })
);

export const deleteScheduleItemSuccess = createAction(
  '[ScheduleItems] ScheduleItem Delete Success',
  (payload: ScheduleItem) => ({ payload })
);

export const deleteScheduleItemUndo = createAction(
  '[ScheduleItems] ScheduleItem Delete Undo',
  (payload: ScheduleItem) => ({ payload })
);

export const deleteScheduleItemError = createAction(
  '[ScheduleItems] ScheduleItems Delete Error',
  (payload: any) => ({payload})
);

const allScheduleItemActions = union({
  unloadScheduleItems,
  loadScheduleItems,
  scheduleItemsLoadSuccess,
  scheduleItemsLoadError,
  
  loadScheduleItemTypes,
  scheduleItemTypesLoadSuccess,
  scheduleItemTypesLoadError,

  loadUnassignedScheduleItems,
  unassignedScheduleItemsLoadSuccess,
  unassignedScheduleItemsLoadError,
  resetUnassignedScheduleItems,

  addScheduleItem,
  addScheduleItemOptimistic,
  addScheduleItemSuccess,
  addScheduleItemError,
  addScheduleItemUndo,

  saveScheduleItem,
  saveScheduleItemOptimistic,
  saveScheduleItemSuccess,
  saveScheduleItemError,
  saveScheduleItemUndo,

  addScheduleItemType,
  addScheduleItemTypeOptimistic,
  addScheduleItemTypeSuccess,
  addScheduleItemTypeUndo,

  deleteScheduleItemOptimistic,
  deleteScheduleItem,
  deleteScheduleItemSuccess,
  deleteScheduleItemError,
  deleteScheduleItemUndo,
});

export type ScheduleItemsActionsUnion = typeof allScheduleItemActions;