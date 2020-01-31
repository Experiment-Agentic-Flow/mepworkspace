import {
  ScheduleItemsActionsUnion, scheduleItemsLoadSuccess, scheduleItemTypesLoadSuccess, addScheduleItemType,
  addScheduleItemTypeSuccess, addScheduleItemSuccess, addScheduleItem, addScheduleItemTypeUndo,
  addScheduleItemOptimistic, addScheduleItemTypeOptimistic, addScheduleItemUndo, saveScheduleItemOptimistic,
  saveScheduleItemSuccess, saveScheduleItemUndo, unassignedScheduleItemsLoadSuccess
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
  scheduleItemsUndo: ScheduleItem[];
  scheduleItemTypes: ScheduleItemType[];
  unassignedScheduleItems: PickListViewModel[];
}
export interface ScheduleItemsPartialState {
  readonly [SCHEDULEITEMS_FEATURE_KEY]: ScheduleItemsState;
}
export const initialState: ScheduleItemsState = {
  scheduleItems: [],
  scheduleItemsUndo: [],
  scheduleItemTypes: [] = [],
  unassignedScheduleItems: []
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
        unassignedScheduleItems: [...action.payload]
      };
    }

    // *** Add Schedule Item ***

    case addScheduleItemOptimistic.type: {
      if (state.scheduleItems.find(item => item.id === action.payload.id)) return state;

      return {
        ...state,
        scheduleItems: [...state.scheduleItems, { ...action.payload, optimisticStatus: OptimisticUpdateStatus.Pending }]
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

    // *** Save Schedule Item ***

    case saveScheduleItemOptimistic.type: {
      const targetIndex = state.scheduleItems.findIndex(item => item.id === action.payload.id);
      if (targetIndex < 0) return state;

      const undoScheduleItems = [...state.scheduleItemsUndo];
      undoScheduleItems.push({ ...state.scheduleItems[targetIndex] });

      const editedScheduleItems = [...state.scheduleItems];
      editedScheduleItems[targetIndex] = {
        ...action.payload,
        optimisticStatus: OptimisticUpdateStatus.Updating
      }

      return {
        ...state,
        scheduleItems: editedScheduleItems,
        scheduleItemsUndo: undoScheduleItems
      };
    }

    case saveScheduleItemSuccess.type: {
      const targetIndex = state.scheduleItems.findIndex(item => item.optimisticStatus === OptimisticUpdateStatus.Updating && item.id === action.payload);
      state.scheduleItems[targetIndex].optimisticStatus = OptimisticUpdateStatus.Complete;

      const undoScheduleItems = [...state.scheduleItemsUndo];
      undoScheduleItems.splice(undoScheduleItems.findIndex(x => x.id === action.payload));

      return {
        ...state,
        scheduleItems: [...state.scheduleItems],
        scheduleItemsUndo: undoScheduleItems
      };
    }

    case saveScheduleItemUndo.type: {
      return rollbackOptimisticUpdate(state, 'scheduleItems', action.payload);
    }

    // *** Add Schedule Item Type ***

    case addScheduleItemTypeOptimistic.type: {
      if (state.scheduleItemTypes.find(type => type.id === action.payload.id)) return state;
      return {
        ...state,
        scheduleItemTypes: [...state.scheduleItemTypes, { ...action.payload, optimisticStatus: OptimisticUpdateStatus.Pending }]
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

    default: {
      return state;
    }
  }

  function rollbackOptimisticInsert<k extends keyof ScheduleItemsState>(currentState: ScheduleItemsState, key: k, insertedId: string) {
    const targetIndex = currentState[key].findIndex(x => x.id === insertedId && x.optimisticStatus === OptimisticUpdateStatus.Creating);
    currentState[key].splice(targetIndex);
    const newState = {
      ...currentState,
      [key]: [...currentState[key]]
    };
    return newState;
  }

  function rollbackOptimisticUpdate<k extends keyof ScheduleItemsState>(currentState: ScheduleItemsState, key: k, editedId: string) {
    const undoScheduleItems = [...state.scheduleItemsUndo];

    const targetIndex = currentState[key].findIndex(x => x.id === editedId && x.optimisticStatus === OptimisticUpdateStatus.Updating);
    const undoIndex = undoScheduleItems.findIndex(x => x.id === editedId);

    currentState[key][targetIndex] = currentState[key + 'Undo'][undoIndex];
    currentState[key + 'Undo'].splice(undoIndex);

    return {
      ...currentState,
      [key]: [...currentState[key]]
    };
  }
}