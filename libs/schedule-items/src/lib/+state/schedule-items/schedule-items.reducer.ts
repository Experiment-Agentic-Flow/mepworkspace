import {
  ScheduleItemsActionsUnion, scheduleItemsLoadSuccess, scheduleItemTypesLoadSuccess,
  deleteScheduleItemSuccess, addScheduleItemSuccess, addScheduleItemTypeSuccess,
  addScheduleItemTypeUndo, addScheduleItemOptimistic, addScheduleItemTypeOptimistic, addScheduleItemUndo, unassignedScheduleItemsLoadSuccess, deleteScheduleItemOptimistic, deleteScheduleItemUndo
} from './schedule-items.actions';
import { ScheduleItem } from '../../models/schedule-item.model';
import { ScheduleItemType } from '../../models/schedule-item-type.model';
import { PickListViewModel } from '../../models/picklist.model';

export const SCHEDULEITEMS_FEATURE_KEY = 'scheduleitems';

export enum OptimisticUpdateStatus {
  pendingCreate,
  pendingDelete,
  pendingUpdate,
  Complete,
  Failed
}
export interface OptimisticUpdates {
  optimisticUpdateMap: { [key: string]: OptimisticUpdateStatus[] };
}
export interface ScheduleItemsState extends OptimisticUpdates {
  optimisticUpdateMap: { [key: string]: OptimisticUpdateStatus[] };

  scheduleItems: ScheduleItem[];
  scheduleItemTypes: ScheduleItemType[];
  unassignedScheduleItems: PickListViewModel[];
}
export interface ScheduleItemsPartialState {
  readonly [SCHEDULEITEMS_FEATURE_KEY]: ScheduleItemsState;
}
export const initialState: ScheduleItemsState = {
  optimisticUpdateMap: {},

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
      if (state.scheduleItems.find(item => item.id === action.payload.id)) return state;
      const newState = {
        ...state,
        optimisticUpdateMap: { ...state.optimisticUpdateMap, [action.payload.id]: [OptimisticUpdateStatus.pendingCreate] },
        scheduleItems: [...state.scheduleItems, { ...action.payload }]
      }

      return newState;
    }
    case addScheduleItemSuccess.type: {
      const insertedIndex = state.scheduleItems.findIndex(x => x.id === action.payload.id);

      const newState = {
        ...state,
        optimisticUpdateMap: { ...state.optimisticUpdateMap, [action.payload.id]: [OptimisticUpdateStatus.Complete] },
        scheduleItems: [...state.scheduleItems]
      };
      newState.scheduleItems[insertedIndex] = { ...action.payload };
      return newState;
    }
    case addScheduleItemUndo.type: {
      return rollbackOptimisticInsert(state, 'scheduleItems', action.payload.id);
    }

    case addScheduleItemTypeOptimistic.type: {
      if (state.scheduleItemTypes.find(type => type.id === action.payload.id)) return state;

      const newState = {
        ...state,
        optimisticUpdateMap: { ...state.optimisticUpdateMap, [action.payload.id]: [OptimisticUpdateStatus.pendingCreate] },
        scheduleItemTypes: [...state.scheduleItemTypes, { ...action.payload }]
      };

      return newState;
    }
    case addScheduleItemTypeSuccess.type: {
      const insertedIndex = state.scheduleItemTypes.findIndex(x => x.id === action.payload.id);
      const newState = {
        ...state,
        optimisticUpdateMap: { ...state.optimisticUpdateMap, [action.payload.id]: [OptimisticUpdateStatus.Complete] },
        scheduleItemTypes: [...state.scheduleItemTypes]
      };
      newState.scheduleItemTypes[insertedIndex] = { ...action.payload }

      return newState;
    }
    case addScheduleItemTypeUndo.type: {
      return rollbackOptimisticInsert(state, 'scheduleItemTypes', action.payload.id);
    }

    case deleteScheduleItemOptimistic.type: {
      const newState = {
        ...state,
        optimisticUpdateMap: { ...state.optimisticUpdateMap, [action.payload.id]: [...(state.optimisticUpdateMap[action.payload.id] || []), OptimisticUpdateStatus.pendingDelete] },
        scheduleItems: [...state.scheduleItems]
      };

      return newState;
    }
    case deleteScheduleItemSuccess.type: {
      const newState = {
        ...state,
        scheduleItems: state.scheduleItems.filter(item => item.id !== action.payload.id)
      };

      const updatesMap = { ...newState.optimisticUpdateMap };
      delete updatesMap[action.payload.id];
      newState.optimisticUpdateMap = updatesMap;

      return newState;
    }
    case deleteScheduleItemUndo.type: {
      return rollbackOptimisticDelete(state, 'scheduleItems', action.payload.id);
    }
    default: {
      return state;
    }
  }

  function rollbackOptimisticDelete<k extends keyof Pick<ScheduleItemsState, 'scheduleItems' | 'scheduleItemTypes'>>(currentState: ScheduleItemsState, key: k, deletedId: string) {
    const deletedIndex = state[key].findIndex(x => x.id === deletedId);
    if (deletedIndex === -1) return currentState;

    const newState = {
      ...currentState,
      [key]: [...currentState[key]]
    };
    newState.optimisticUpdateMap[deletedId] = [OptimisticUpdateStatus.Failed]
    newState[key][deletedIndex] = {...state.scheduleItems[deletedIndex] };

    return newState;
  }

  function rollbackOptimisticInsert<k extends keyof Pick<ScheduleItemsState, 'scheduleItems' | 'scheduleItemTypes'>>(currentState: ScheduleItemsState, key: k, insertedId: string) {
    const insertedIndex = state[key].findIndex(x => x.id === insertedId && x.optimisticStatus === OptimisticUpdateStatus.pendingCreate);
    if (insertedIndex === -1) return currentState;

    const newState = {
      ...currentState,
      [key]: [...currentState[key]]
    };
    newState.optimisticUpdateMap[insertedId] = [OptimisticUpdateStatus.Failed]
    newState[key][insertedIndex] = { ...newState[key][insertedIndex] };
    return newState;
  }
}