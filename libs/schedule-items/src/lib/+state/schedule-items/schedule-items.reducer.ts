import {
  ScheduleItemsActionsUnion, scheduleItemsLoadSuccess, scheduleItemTypesLoadSuccess,
  deleteScheduleItemSuccess, addScheduleItemSuccess, addScheduleItemTypeSuccess,
  addScheduleItem, addScheduleItemTypeUndo, addScheduleItemOptimistic, addScheduleItemTypeOptimistic, addScheduleItemUndo, unassignedScheduleItemsLoadSuccess, deleteScheduleItemOptimistic, deleteScheduleItemUndo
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
  pendingCreate, 
  pendingDelete,
  pendingUpdate,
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
        scheduleItems: [...state.scheduleItems, {...action.payload, optimisticStatus: OptimisticUpdateStatus.pendingCreate }]
      };
    }
    case addScheduleItemSuccess.type: {
      const targetIndex = state.scheduleItems.findIndex(item => item.optimisticStatus === OptimisticUpdateStatus.pendingCreate && item.id === action.payload);
      state.scheduleItems[targetIndex].optimisticStatus = OptimisticUpdateStatus.Complete;
      
      return {
        ...state,
        scheduleItems: [...state.scheduleItems]
      };
    }
    case addScheduleItemUndo.type: {
      return rollbackOptimisticInsert(state, 'scheduleItems', action.payload.id);
    }

    case addScheduleItemTypeOptimistic.type: {
      if(state.scheduleItemTypes.find(type => type.id === action.payload.id)) return state;
      
      return {
        ...state,
        scheduleItemTypes: [...state.scheduleItemTypes, {...action.payload, optimisticStatus: OptimisticUpdateStatus.pendingCreate }]
      };
    }
    case addScheduleItemTypeSuccess.type: {
      const insertedIndex = state.scheduleItemTypes.findIndex(itemType => itemType.optimisticStatus === OptimisticUpdateStatus.pendingCreate && itemType.id === action.payload);
      state.scheduleItemTypes[insertedIndex].optimisticStatus = OptimisticUpdateStatus.Complete;
      
      return {
        ...state,
        scheduleItemTypes: [...state.scheduleItemTypes]
      };
    }
    case addScheduleItemTypeUndo.type: {
      return rollbackOptimisticInsert(state, 'scheduleItemTypes', action.payload.id);
    }

    case deleteScheduleItemOptimistic.type: {
      const item = state.scheduleItems.find(existing => existing.id === action.payload.id);
      return {
        ...state,
        scheduleItems: [...state.scheduleItems, {...item, optimisticStatus: OptimisticUpdateStatus.pendingDelete }]
      };
    }
    case deleteScheduleItemSuccess.type: {
      state.scheduleItems.splice(state.scheduleItems.findIndex(item => item.id === action.payload), 1); 
      return {
        ...state,
        scheduleItems: [...state.scheduleItems]
      };
    }
    case deleteScheduleItemUndo.type: {
      const item = state.scheduleItems.find(existing => existing.id === action.payload.id && item.optimisticStatus === OptimisticUpdateStatus.pendingDelete);
      delete item.optimisticStatus;
      return state;
    }

    default: {
      return state;
    }
  }

  function rollbackOptimisticInsert<k extends keyof ScheduleItemsState>(currentState: ScheduleItemsState, key: k, insertedId: string) {
    const targetIndex = state[key].findIndex(x => x.id === insertedId && x.optimisticStatus === OptimisticUpdateStatus.pendingCreate);
    if(targetIndex === -1) return currentState;

    currentState[key].splice(targetIndex);
    const newState = {
      ...currentState,
      [key]: [...state[key]]
    };
    return newState;
  }
}