import { SystemwbsesAction, SystemwbsesActionTypes } from './systemwbses.actions';
import { WbsTypeDto, WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

export const SYSTEMWBSES_FEATURE_KEY = 'systemwbses';

export interface SystemwbsesState {
  wbsTypeList: WbsTypeDto[]; // list of Systemwbses; analogous to a sql normalized table
  loaded: boolean; // has the Systemwbses list been loaded
  error?: any; // last none error (if any)
  // Which wbs is just created? It's different than selectedId
  selectedWbsTypes?: WbsTypeDto[];//WbsTypeEntities;
  updated?: WbsTypeDto;
  deletedWbsTypeId?: string;
  updateError?: any;
  itemsImported?: boolean;
}

export interface SystemwbsesPartialState {
  readonly [SYSTEMWBSES_FEATURE_KEY]: SystemwbsesState;
}

export const initialSystemWbsesState: SystemwbsesState = {
  wbsTypeList: [] as WbsTypeDto[],
  loaded: false,
  deletedWbsTypeId: undefined
};

export function systemwbsesReducer(
  state: SystemwbsesState = initialSystemWbsesState,
  action: SystemwbsesAction
): SystemwbsesState {
  switch (action.type) {
    case SystemwbsesActionTypes.LoadSystemwbses:{
      state={
        ...state,
        loaded : false
      };
      break;
    }
    case SystemwbsesActionTypes.SystemwbsesLoaded: {
      state = {
        ...state,
        wbsTypeList: action.payload,
        loaded: true,
        error: null,
        updated: null
      };
      break;
    }
    case SystemwbsesActionTypes.WbsTypeCreateError: {
      state = {
        ...state,
        error: action.payload
      };
      break;
    }
    case SystemwbsesActionTypes.WbsTypesSelected: {
      state = {
        ...state,
        selectedWbsTypes: action.payload
      };
      break;
    }
    case SystemwbsesActionTypes.WbsTypeUpdated: {
      const index = state.wbsTypeList.findIndex(wt => wt.id === action.payload.id);
      state.wbsTypeList[index] = action.payload;
      state = {
        ...state,
        updated: action.payload
      };
      break;
    }
    case SystemwbsesActionTypes.ClearSelectedWbsTypes: {
      state = {
        ...state,
        selectedWbsTypes: null
      };
      break;
    }
    case SystemwbsesActionTypes.ClearWbsTypeError: {
      state = {
        ...state,
        error: null
      };
      break;
    }
    case SystemwbsesActionTypes.WbsTypeDeleted: {
      const index = state.wbsTypeList.findIndex(wt => wt.id === action.id);
      const oldWbsTypes = [...state.wbsTypeList];
      oldWbsTypes.splice(index, 1);

      state = {
        ...state,
        wbsTypeList: oldWbsTypes,
        selectedWbsTypes: null,
        deletedWbsTypeId: action.id
      };
      break;
    }
    case SystemwbsesActionTypes.WbsTypeDeleteError: {
      state = {
        ...state,
        error: action.payload,
        selectedWbsTypes: null,
        updated: null
      };
      break;
    }

    case SystemwbsesActionTypes.WbsTypeUpdateError: {
      state = {
        ...state,
        updateError: action.payload
      }
      break;
    }

    case SystemwbsesActionTypes.ClearWbsTypeUpdateError: {
      state = {
        ...state,
        updateError: null
      };
      break;
    }

    case SystemwbsesActionTypes.ClearDeletedWbsType: {
      state = {
        ...state,
        deletedWbsTypeId: undefined
      }
      break;
    }

    case SystemwbsesActionTypes.ClearUpdatedWbsType: {
      state = {
        ...state,
        updated: undefined
      }
      break;
    }

    case SystemwbsesActionTypes.ClearSystemwbsesState: {
      state = {
        ...initialSystemWbsesState
      }
      break;
    }

    case SystemwbsesActionTypes.ItemsImported: {
      state = {
        ...state,
        itemsImported: action.payload
      }
      break;
    }

    case SystemwbsesActionTypes.ItemsImportError: {
      state = {
        ...state,
        error: action.payload
      }
      break;
    }

    case SystemwbsesActionTypes.ClearImportedItems: {
      state = {
        ...state,
        itemsImported: undefined
      }
      break;
    }
  }
  return state;
}
