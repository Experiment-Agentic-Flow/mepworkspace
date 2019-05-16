import { CosttypesAction, CosttypesActionTypes } from './costtypes.actions';
import { CostTypeDto } from '../../costtypes/models/costtypes';

export const COSTTYPES_FEATURE_KEY = 'costtypes';

/**
 * Interface for the 'Costtypes' data used in
 *  - CosttypesState, and
 *  - costtypesReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface CostType {
  id: string;
  name: string;
  type: string;
  datemodified: Date;
  isNewCostCategory: boolean;
}

export interface CosttypesState {
  list: CostType[]; // list of Costtypes; analogous to a sql normalized table
  selectedId?: string | number; // which Costtypes record has been selected
  loaded: boolean; // has the Costtypes list been loaded
  error?: any; // last none error (if any)
  created?: CostTypeDto;
}

export interface CosttypesPartialState {
  readonly [COSTTYPES_FEATURE_KEY]: CosttypesState;
}

export const initialCostTypeState: CosttypesState = {
  list: [],
  loaded: false
};

export function costtypesReducer(state: CosttypesState = initialCostTypeState, action: CosttypesAction): CosttypesState {
  switch (action.type) {
    case CosttypesActionTypes.CosttypesLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }

    case CosttypesActionTypes.CostTypeEdit: {
      const targetCostTypeIndex = state.list.findIndex(x => x.id === action.payload.id);
      const costType = state.list[targetCostTypeIndex];
      const updatedCostType = {
        ...costType,
        ...action.payload
      };

      const costTypeList = [...state.list];
      costTypeList[targetCostTypeIndex] = updatedCostType;

      state = {
        ...state,
        list: costTypeList,
        loaded: true
      };
      break;
    }

    case CosttypesActionTypes.CreateCostType: {
      state = {
        ...state,
        list: [...state.list, action.payload],
        selectedId: action.payload.id
      };
      break;
    }

    case CosttypesActionTypes.CostTypeDeleted: {
      var index = state.list.findIndex(ct => ct.id === action.id);
      var oldCostTypeState = [...state.list];
      if (index >= 0) {
        oldCostTypeState.splice(index, 1);
      }

      state = {
        ...state,
        list: oldCostTypeState,
        selectedId: null,
      };
      break;
    }
    case CosttypesActionTypes.DuplicateCostType: {
      state = {
        ...state,
        list: [...state.list, action.payload],
        selectedId: action.payload.id
      };
      break;
    }
  }
  return state;
}
