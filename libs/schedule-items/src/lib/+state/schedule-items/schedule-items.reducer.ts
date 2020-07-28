import {
  ScheduleItemsActionsUnion, scheduleItemsLoadSuccess, scheduleItemTypesLoadSuccess,
  deleteScheduleItemSuccess, addScheduleItemSuccess, addScheduleItemTypeSuccess,
  addScheduleItemTypeUndo, addScheduleItemOptimistic, addScheduleItemTypeOptimistic,
  addScheduleItemUndo, unassignedScheduleItemsLoadSuccess, deleteScheduleItemOptimistic,
  deleteScheduleItemUndo, saveScheduleItemOptimistic, saveScheduleItemSuccess, saveScheduleItemUndo, resetUnassignedScheduleItems
} from './schedule-items.actions';
import { ScheduleItem } from '../../models/schedule-item.model';
import { ScheduleItemType } from '../../models/schedule-item-type.model';
import { PickListViewModel } from '@hcworkspace/data-models/estimate-models';

export const SCHEDULEITEMS_FEATURE_KEY = 'scheduleitems';

export enum OptimisticUpdateStatus {
  PendingCreate,
  PendingDelete,
  PendingUpdate,
  Complete,
  Failed
}
export interface OptimisticUpdates {
  optimisticUpdateMap: { [key: string]: OptimisticUpdateStatus[] };
}
export interface ScheduleItemsState extends OptimisticUpdates {
  optimisticUpdateMap: { [key: string]: OptimisticUpdateStatus[] };
  optimisticUndo: { [key: string]: any };

  scheduleItems: ScheduleItem[];
  scheduleItemTypes: ScheduleItemType[];
  unassignedScheduleItems: PickListViewModel[];
  unassignedScheduleItemsLoaded: boolean;
}
export interface ScheduleItemsPartialState {
  readonly [SCHEDULEITEMS_FEATURE_KEY]: ScheduleItemsState;
}
export const initialState: ScheduleItemsState = {
  optimisticUpdateMap: {},
  optimisticUndo: {},

  scheduleItems: [],
  scheduleItemTypes: [] = [],
  unassignedScheduleItems: [],
  unassignedScheduleItemsLoaded: false
};

export function scheduleItemsReducer(state = initialState, action: ScheduleItemsActionsUnion): ScheduleItemsState {
  switch (action.type) {

    // *** Load Schedule Items & Item Types ***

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
        unassignedScheduleItems: [...action.payload],
        unassignedScheduleItemsLoaded: true
      };
    }

    case resetUnassignedScheduleItems.type: {
      return { 
        ...state,
        unassignedScheduleItems: [] = [],
        unassignedScheduleItemsLoaded: false
      };
    }

    // *** Add Schedule Item ***

    case addScheduleItemOptimistic.type: {
      if (state.scheduleItems.find(item => item.id === action.payload.id)) return state;
      const newState = {
        ...state,
        scheduleItems: [...state.scheduleItems, { ...action.payload }],
        optimisticUpdateMap: { ...state.optimisticUpdateMap }
      }
      newState.optimisticUpdateMap[action.payload.id] = [...(state.optimisticUpdateMap[action.payload.id] || []), OptimisticUpdateStatus.PendingCreate];

      return newState;
    }

    case addScheduleItemSuccess.type: {
      const newState = {
        ...state,
        scheduleItems: [...state.scheduleItems],
        optimisticUpdateMap: { ...state.optimisticUpdateMap }
      };
      newState.optimisticUpdateMap[action.payload.id] = [...newState.optimisticUpdateMap[action.payload.id], OptimisticUpdateStatus.Complete];
      return newState;
    }

    case addScheduleItemUndo.type: {
      return rollbackOptimisticInsert(state, 'scheduleItems', action.payload.id);
    }

    // *** Save Schedule Item ***

    case saveScheduleItemOptimistic.type: {
      const targetIndex = state.scheduleItems.findIndex(item => item.id === action.payload.id);
      if (targetIndex < 0) return state;

      const undoMap = { ...state.optimisticUndo };
      undoMap[action.payload.id] = { ...state.scheduleItems[targetIndex] };

      const editedScheduleItems = [...state.scheduleItems];
      editedScheduleItems[targetIndex] = { ...action.payload }

      const newState = {
        ...state,
        scheduleItems: editedScheduleItems,
        optimisticUpdateMap: { ...state.optimisticUpdateMap },
        optimisticUndo: undoMap,
      };
      newState.optimisticUpdateMap[action.payload.id] = [...(state.optimisticUpdateMap[action.payload.id] || []), OptimisticUpdateStatus.PendingUpdate];

      return newState;
    }

    case saveScheduleItemSuccess.type: {
      const newState = {
        ...state,
        optimisticUpdateMap: { ...state.optimisticUpdateMap }
      };
      newState.optimisticUpdateMap[action.payload] = [...(state.optimisticUpdateMap[action.payload] || []), OptimisticUpdateStatus.Complete];
      
      return newState;
    }

    case saveScheduleItemUndo.type: {
      return rollbackOptimisticUpdate(state, 'scheduleItems', action.payload.id);
    }

    // *** Add Schedule Item Type ***

    case addScheduleItemTypeOptimistic.type: {
      if (state.scheduleItemTypes.find(type => type.id === action.payload.id)) return state;

      const newState = {
        ...state,
        scheduleItemTypes: [...state.scheduleItemTypes, { ...action.payload }],
        optimisticUpdateMap: { ...state.optimisticUpdateMap }
      };
      newState.optimisticUpdateMap[action.payload.id] = [...(state.optimisticUpdateMap[action.payload.id] || []), OptimisticUpdateStatus.PendingCreate];

      return newState;
    }

    case addScheduleItemTypeSuccess.type: {
      const newState = {
        ...state,
        optimisticUpdateMap: { ...state.optimisticUpdateMap },
      };
      newState.optimisticUpdateMap[action.payload.id] = [...(newState.optimisticUpdateMap[action.payload.id] || []), OptimisticUpdateStatus.Complete];

      return newState;
    }

    case addScheduleItemTypeUndo.type: {
      return rollbackOptimisticInsert(state, 'scheduleItemTypes', action.payload.id);
    }

    // *** Delete Schedule Item ***

    case deleteScheduleItemOptimistic.type: {
      const newState = {
        ...state,
        optimisticUpdateMap: {
          ...state.optimisticUpdateMap,
          [action.payload.id]: [...(state.optimisticUpdateMap[action.payload.id] || []), OptimisticUpdateStatus.PendingDelete]
        },
      };

      return newState;
    }

    case deleteScheduleItemSuccess.type: {
      const newState = {
        ...state,
        scheduleItems: state.scheduleItems.filter(item => item.id !== action.payload.id),
        optimisticUpdateMap: { ...state.optimisticUpdateMap },
      };

      delete newState.optimisticUpdateMap[action.payload.id];

      return newState;
    }

    case deleteScheduleItemUndo.type: {
      const newState = {
        ...state,
        optimisticUpdateMap: { ...state.optimisticUpdateMap }
      };
      newState.optimisticUpdateMap[action.payload.id] = [...newState.optimisticUpdateMap[action.payload.id], OptimisticUpdateStatus.Failed]
      return newState;
    }

    default: {
      return state;
    }
  }

  function rollbackOptimisticInsert<k extends keyof Pick<ScheduleItemsState, 'scheduleItems' | 'scheduleItemTypes'>>(currentState: ScheduleItemsState, key: k, insertedId: string) {
    const insertedIndex = state[key].findIndex(x => x.id === insertedId);
    if (insertedIndex === -1) return currentState;

    const newState = { ...currentState, 
      [key]: [...currentState[key]],
      optimisticUpdateMap: { ...currentState.optimisticUpdateMap }
    };
    newState.optimisticUpdateMap[insertedId] = [...(newState.optimisticUpdateMap[insertedId] || []), OptimisticUpdateStatus.Failed]
    newState[key].splice(insertedIndex);

    return newState;
  }

  function rollbackOptimisticUpdate<k extends keyof Pick<ScheduleItemsState, 'scheduleItems' | 'scheduleItemTypes'>>(currentState: ScheduleItemsState, key: k, editedId: string) {
    const targetIndex = currentState[key].findIndex(x => x.id === editedId);
    if (targetIndex === -1) return currentState;

    const undo = { ...currentState.optimisticUndo };

    const newState = {
      ...currentState,
      [key]: [...currentState[key]],
      optimisticUpdateMap: { ...currentState.optimisticUpdateMap },
    };
    newState.optimisticUpdateMap[editedId] = [...(newState.optimisticUpdateMap[editedId] || []), OptimisticUpdateStatus.Failed];
    newState[key][targetIndex] = undo[editedId];

    return newState;
  }
}