import {
  ScheduleItemsActionsUnion, scheduleItemsLoadSuccess, scheduleItemTypesLoadSuccess, addScheduleItemType,
  addScheduleItemTypeSuccess, addScheduleItemSuccess, addScheduleItem, addScheduleItemTypeUndo, addScheduleItemOptimistic, addScheduleItemTypeOptimistic, addScheduleItemUndo
} from './schedule-items.actions';
import { ScheduleItem } from '../../models/schedule-item.model';
import { ScheduleItemType } from '../../models/schedule-item-type.model';

export const SCHEDULEITEMS_FEATURE_KEY = 'scheduleitems';

export interface OptimisticUpdate { id: string, pending?: boolean };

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
    case addScheduleItem.type: {
      const targetIndex = state.scheduleItems.findIndex(item => item.id === action.payload.id);
      state.scheduleItems[targetIndex].pending = true;
      return {
        ...state,
        scheduleItems: [...state.scheduleItems]
      };
    }
    case addScheduleItemOptimistic.type: {
      if(state.scheduleItems.find(item => item.id === action.payload.id)) return state;
      
      return {
        ...state,
        scheduleItems: [...state.scheduleItems, {...action.payload }]
      };
    }
    case addScheduleItemSuccess.type: {
      const targetIndex = state.scheduleItems.findIndex(item => item.pending && item.id === action.payload);
      state.scheduleItems[targetIndex].pending = false;
      
      return {
        ...state,
        scheduleItems: [...state.scheduleItems]
      };
    }
    case addScheduleItemUndo.type: {
      
      return rollbackOptimisticInsert(state, 'scheduleItems', action.payload);
    }
    case addScheduleItemType.type: {
      const targetIndex = state.scheduleItemTypes.findIndex(type => type.id === action.payload.id);
      state.scheduleItemTypes[targetIndex].pending = true;
      return {
        ...state,
        scheduleItemTypes: [...state.scheduleItemTypes]
      };
    }
    case addScheduleItemTypeOptimistic.type: {
      if(state.scheduleItemTypes.find(type => type.id === action.payload.id)) return state;
      
      return {
        ...state,
        scheduleItemTypes: [...state.scheduleItemTypes, {...action.payload}]
      };
    }
    case addScheduleItemTypeSuccess.type: {
      const insertedIndex = state.scheduleItemTypes.findIndex(itemType => itemType.pending && itemType.id === action.payload);
      state.scheduleItemTypes[insertedIndex].pending = false;
      
      return {
        ...state,
        scheduleItemTypes: [...state.scheduleItemTypes]
      };
    }
    case addScheduleItemTypeUndo.type: {
      return rollbackOptimisticInsert(state, 'scheduleItemTypes', action.payload.itemTypeId);
    }
    default: {
      return state;
    }
  }

  function rollbackOptimisticInsert<k extends keyof ScheduleItemsState>(state: ScheduleItemsState, key: k, insertedId: string) {
    const targetIndex = state[key].findIndex(x => x.id === insertedId);
    state[key].splice(targetIndex);
    const newState = {
      ...state,
      [key]: [...state[key]]
    };
    return newState;
  }
}