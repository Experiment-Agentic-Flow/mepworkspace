import {
  ScheduleItemsActionsUnion, scheduleItemsLoadSuccess, scheduleItemTypesLoadSuccess, addScheduleItemType,
  deleteScheduleItemSuccess, addScheduleItemSuccess, addScheduleItemTypeSuccess,
  addScheduleItem, addScheduleItemTypeUndo, addScheduleItemOptimistic, addScheduleItemTypeOptimistic, addScheduleItemUndo, unassignedScheduleItemsLoadSuccess
} from './schedule-items.actions';
import { ScheduleItem } from '../../models/schedule-item.model';
import { ScheduleItemType } from '../../models/schedule-item-type.model';
import { PickListViewModel } from '../../models/picklist.model';

export const SCHEDULEITEMS_FEATURE_KEY = 'scheduleitems';

export interface OptimisticUpdate { 
  id: string
  optimisticStatus?: OptimisticUpdateStatus 
};

export enum OptimisticUpdateStatus {
  Pending, // Item has been added to state optmistically but no operation has yet been actioned, it is pending.
  Creating,
  Updating,
  Complete
}

export interface ScheduleItemsState {
  scheduleItems: ScheduleItem[];
  scheduleItemTypes: ScheduleItemType[];
  unassignedScheduleItems: PickListViewModel[];
}
export interface ScheduleItemsPartialState {
  readonly [SCHEDULEITEMS_FEATURE_KEY]: ScheduleItemsState;
}
export const initialState: ScheduleItemsState = {
  scheduleItems: [],
  scheduleItemTypes: [] = [],
  unassignedScheduleItems: []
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
    case unassignedScheduleItemsLoadSuccess.type: {
      return {
        ...state,
        unassignedScheduleItems: [...action.payload]
      };
    }
    case addScheduleItemOptimistic.type: {
      if(state.scheduleItems.find(item => item.id === action.payload.id)) return state;
      
      return {
        ...state,
        scheduleItems: [...state.scheduleItems, {...action.payload, optimisticStatus: OptimisticUpdateStatus.Pending }]
      };
    }
    case addScheduleItem.type: {
      const targetIndex = state.scheduleItems.findIndex(item => item.id === action.payload.id && item.optimisticStatus === OptimisticUpdateStatus.Pending);
      state.scheduleItems[targetIndex].optimisticStatus = OptimisticUpdateStatus.Creating;
      return {
        ...state,
        scheduleItems: [...state.scheduleItems]
      };
    }
    case addScheduleItemSuccess.type: {
      const targetIndex = state.scheduleItems.findIndex(item => item.optimisticStatus === OptimisticUpdateStatus.Creating && item.id === action.payload);
      state.scheduleItems[targetIndex].optimisticStatus = OptimisticUpdateStatus.Complete;
      
      return {
        ...state,
        scheduleItems: [...state.scheduleItems]
      };
    }
    case addScheduleItemUndo.type: {
      return rollbackOptimisticInsert(state, 'scheduleItems', action.payload);
    }
    case addScheduleItemTypeOptimistic.type: {
      if(state.scheduleItemTypes.find(type => type.id === action.payload.id)) return state;
      
      return {
        ...state,
        scheduleItemTypes: [...state.scheduleItemTypes, {...action.payload, optimisticStatus: OptimisticUpdateStatus.Pending }]
      };
    }
    case addScheduleItemType.type: {
      const targetIndex = state.scheduleItemTypes.findIndex(type => type.id === action.payload.id && type.optimisticStatus === OptimisticUpdateStatus.Pending);
      state.scheduleItemTypes[targetIndex].optimisticStatus = OptimisticUpdateStatus.Creating;
      return {
        ...state,
        scheduleItemTypes: [...state.scheduleItemTypes]
      };
    }
    case addScheduleItemTypeSuccess.type: {
      const insertedIndex = state.scheduleItemTypes.findIndex(itemType => itemType.optimisticStatus === OptimisticUpdateStatus.Creating && itemType.id === action.payload);
      state.scheduleItemTypes[insertedIndex].optimisticStatus = OptimisticUpdateStatus.Complete;
      
      return {
        ...state,
        scheduleItemTypes: [...state.scheduleItemTypes]
      };
    }
    case addScheduleItemTypeUndo.type: {
      return rollbackOptimisticInsert(state, 'scheduleItemTypes', action.payload.itemTypeId);
    }
    case deleteScheduleItemSuccess.type: {
      state.scheduleItems.splice(state.scheduleItems.findIndex(item => item.id === action.payload),1); 
      return {
        ...state,
        scheduleItems: [...state.scheduleItems]
      };
    }
    default: {
      return state;
    }
  }

  function rollbackOptimisticInsert<k extends keyof ScheduleItemsState>(state: ScheduleItemsState, key: k, insertedId: string) {
    const targetIndex = state[key].findIndex(x => x.id === insertedId && x.optimisticStatus === OptimisticUpdateStatus.Creating);
    state[key].splice(targetIndex);
    const newState = {
      ...state,
      [key]: [...state[key]]
    };
    return newState;
  }
}