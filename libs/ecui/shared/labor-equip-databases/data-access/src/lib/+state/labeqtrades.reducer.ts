import { LabEqTradesAction, LabEqTradesActionTypes } from './labeqtrades.actions';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqTradeDto } from '../models/dto/labeqtradedto';

export const LABEQTRADES_FEATURE_KEY = 'labeqtrade';

/**
 * Interface for the 'labeqtrade' data used in
 *  - LabEqTradesState, and
 *  - LabEqTradesReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
/*
export interface LabEqTrade {
  id: string;
  name: string;
  isDeleted: boolean;
  lastModified: Date;
}
*/
export interface LabEqTradesState {
  list: LabEqTradeDto[]; // list of LabEqTrades; analogous to a sql normalized table
  loaded: boolean; // has the LabEqTrades list been loaded
  error?: any; // last known error (if any)
  created?: LabEqTradeDto;
  createdId?: string | number;
  updated?: LabEqTradeDto;
  updatedError?: { LabEqTrade: LabEqTradeDto, error: string };
  duplicatedId?: string;
  duplicated? : LabEqTradeDto;
  restoredLabEqTrade? : LabEqTradeDto;
  restoredLabEqTradeId?: string;
  deletedLabEqTradeId?: string;
}

export interface LabEqTradesPartialState {
  readonly [LABEQTRADES_FEATURE_KEY]: LabEqTradesState;
}

export const initialLabEqTradesState: LabEqTradesState = {
  list: [],
  loaded: false,
  restoredLabEqTrade: undefined,
  restoredLabEqTradeId: undefined,
  deletedLabEqTradeId: undefined,
  duplicatedId: undefined,
  duplicated: undefined,
  createdId: undefined,
  created: undefined,
  updated: undefined,
  updatedError: undefined,
};

export function LabEqTradesReducer(
  state: LabEqTradesState = initialLabEqTradesState,
  action: LabEqTradesAction
): LabEqTradesState {
  switch (action.type) {
    case LabEqTradesActionTypes.LabEqTradesLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true,
        updated: null
      };
      break;
    }

    case LabEqTradesActionTypes.LabEqTradeUpdated: {
      const targetLabEqTradeIndex = state.list.findIndex(x => x.id === action.payload.id);
      const LabEqTrade = state.list[targetLabEqTradeIndex];
      // Merge updated w/ existing
      const updatedLabEqTrade = {
        ...LabEqTrade,
        ...action.payload
      };

      const LabEqTradeList = [...state.list];
      LabEqTradeList[targetLabEqTradeIndex] = updatedLabEqTrade;

      state = {
        ...state,
        list: LabEqTradeList,
        loaded: true,
        updated: action.payload
      };
      break;
    }

    case LabEqTradesActionTypes.LabEqTradeUpdateError: {
      state = {
        ...state,
        updatedError: { LabEqTrade: state.list.find(l => l.id === action.payload.id), error: action.payload.error.error }
      };
      break;
    }

    case LabEqTradesActionTypes.LabEqTradeCreated: {
      state = {
        ...state,
        list: [...state.list, action.payload],
        createdId: action.payload.id,
        created: action.payload
      };
      break;
    }

    case LabEqTradesActionTypes.LabEqTradeDeleted: {
      const index = state.list.findIndex(ct => ct.id === action.payload);
      const LabEqTrade = state.list[index];

      const updatedLabEqTrade = {
        ...LabEqTrade,
        isDeleted: true,
      };

      const LabEqTradesList = [...state.list];
      LabEqTradesList[index] = updatedLabEqTrade;
      state = {
        ...state,
        list: LabEqTradesList,
        deletedLabEqTradeId: action.payload
      };
      break;

    }
    case LabEqTradesActionTypes.LabEqTradeHardDeleted: {
      const index = state.list.findIndex(ct => ct.id === action.id);
      const oldLabEqTradestate = [...state.list];
      if (index >= 0) {
        oldLabEqTradestate.splice(index, 1);
      }
      state = {
        ...state,
        list: oldLabEqTradestate
      };
      break;
    }
    case LabEqTradesActionTypes.LabEqTradeRestored: {
      const index = state.list.findIndex(ct => ct.id === action.payload.id);
      const LabEqTrade = state.list[index];

      const updatedLabEqTrade = {
        ...LabEqTrade,
        ...action.payload,
        isDeleted: false
      };

      const LabEqTradesList = [...state.list];
      LabEqTradesList[index] = updatedLabEqTrade;

      state = {
        ...state,
        list: LabEqTradesList,
        restoredLabEqTradeId: action.payload.id,
        restoredLabEqTrade: action.payload
      };
      break;
    }
    case LabEqTradesActionTypes.LabEqTradeDuplicated: {
      state = {
        ...state,
        list: [...state.list, action.payload],
        duplicatedId: action.payload.id,
        duplicated: action.payload
      };
      break;
    }
    case LabEqTradesActionTypes.ClearLabEqTradeUpdateError: {
      state = {
        ...state,
        updatedError: undefined
      };
      break;
    }

    case LabEqTradesActionTypes.ClearRestoredLabEqTrade: {
      state = {
        ...state,
        restoredLabEqTradeId: undefined,
        restoredLabEqTrade: undefined
      }
      break;
    }

    case LabEqTradesActionTypes.ClearDeletedLabEqTrade: {
      state = {
        ...state,
        deletedLabEqTradeId: undefined
      }
      break;
    }

    case LabEqTradesActionTypes.ClearCreatedLabEqTrade: {
      state = {
        ...state,
        created: undefined,
        createdId: undefined

      };
      break;
    }

    case LabEqTradesActionTypes.ClearLabEqTrade: {
      state = {
        ...initialLabEqTradesState
      }
      break;
    }

    case LabEqTradesActionTypes.ClearDuplicatedLabEqTrade: {
      state = {
        ...state,
        duplicatedId: undefined,
        duplicated: undefined
      }
      break;
    }
    
    case LabEqTradesActionTypes.ClearUpdatedLabEqTrade: {
      state = {
        ...state,
        updated: undefined
      };
      break;
    }
  }
  return state;
}
