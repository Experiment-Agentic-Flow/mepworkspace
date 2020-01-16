import { ScheduleItemsActionsUnion, scheduleItemsLoadSuccess, scheduleItemTypesLoadSuccess, saveScheduleItemSuccess, saveScheduleItemError, saveScheduleItemTypeSuccess } from './schedule-items.actions';
import { ScheduleItem, ScheduleItemType } from '../../models/schedule-item.model';

export const SCHEDULEITEMS_FEATURE_KEY = 'scheduleitems';

export interface ScheduleItemsState {
  scheduleItems: ScheduleItem[];
  scheduleItemTypes: ScheduleItemType[];
}
export interface ScheduleItemsPartialState {
  readonly [SCHEDULEITEMS_FEATURE_KEY]: ScheduleItemsState;
}
export const initialState: ScheduleItemsState = {
  scheduleItems: [],
  scheduleItemTypes: [] = [],
};

export function scheduleItemsReducer(state = initialState, action: ScheduleItemsActionsUnion): ScheduleItemsState {
  switch (action.type) {
    case scheduleItemsLoadSuccess.type: {
      return {
        ...state,
        scheduleItems: [...action.payload]
      };
    }
    case scheduleItemTypesLoadSuccess.type: {
      return {
        ...state,
        scheduleItemTypes: [...action.payload]
      };
    }
    case saveScheduleItemSuccess.type: {
      return {
        ...state,
        scheduleItems: [...state.scheduleItems, action.payload]
      };
    }
    case saveScheduleItemTypeSuccess.type: {
      return {
        ...state,
        scheduleItemTypes: [...state.scheduleItemTypes, action.payload]
      };
    }
    default: {
      return state;
    }
  }
}