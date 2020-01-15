import { ScheduleItemsActionsUnion, scheduleItemsLoadSuccess, scheduleItemTypesLoadSuccess, loadScheduleItems, saveScheduleItemSuccess, saveScheduleItemError } from './schedule-items.actions';
import { ScheduleItem, ScheduleItemType } from '../../models/schedule-item.model';

export const SCHEDULEITEMS_FEATURE_KEY = 'scheduleitems';

export interface WriteError {
  type: string;
  id: string;
}
export interface ScheduleItemsState {
  scheduleItems: ScheduleItem[];
  scheduleItemTypes: ScheduleItemType[];
  error?: { type: 'add' | 'edit' | 'delete', id: string }
}
export interface ScheduleItemsPartialState {
  readonly [SCHEDULEITEMS_FEATURE_KEY]: ScheduleItemsState;
}
export const initialState: ScheduleItemsState = {
  scheduleItems: [],
  scheduleItemTypes: [] = [],
};

export function scheduleItemsReducer (state = initialState, action: ScheduleItemsActionsUnion): ScheduleItemsState {
  switch (action.type) {
    case scheduleItemsLoadSuccess.type: {
      return {
        ... state,
        scheduleItems: action.payload
      };
    }
    case scheduleItemTypesLoadSuccess.type: {
      return {
        ... state,
        scheduleItemTypes: action.payload
      };
    }
    case saveScheduleItemSuccess.type: {
      return {
        ... state,
        scheduleItems: [...state.scheduleItems, action.payload]
      };
    }
    default: {
      return state;
    }
  }
}