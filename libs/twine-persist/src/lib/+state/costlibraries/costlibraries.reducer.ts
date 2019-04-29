import { CostlibrariesAction, CostlibrariesActionTypes } from './costlibraries.actions';

export const COSTLIBRARIES_FEATURE_KEY = 'costlibraries';

/**
 * Interface for the 'Costlibraries' data used in
 *  - CostlibrariesState, and
 *  - costlibrariesReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface CostLibrary {
  id: string; //uniqueid
  name: string;
}

// this model is used to bind the data to the edit and create cost library
export class CostLibraryViewModel implements CostLibrary {
  constructor() {
    this.name = '';
  }

  id: string; //uniqueid
  name: string;
}

export interface CostlibrariesState {
  costLibraryList: CostLibrary[]; // list of Costlibraries; analogous to a sql normalized table
  selectedId?: string | number; // which Costlibraries record has been selected
  loaded: boolean; // has the Costlibraries list been loaded
  error?: any; // last none error (if any)
}

export interface CostlibrariesPartialState {
  readonly [COSTLIBRARIES_FEATURE_KEY]: CostlibrariesState;
}

export const initialState: CostlibrariesState = {
  costLibraryList: [],
  loaded: false
};

export function costlibrariesReducer(
  state: CostlibrariesState = initialState,
  action: CostlibrariesAction
): CostlibrariesState {
  switch (action.type) {
    case CostlibrariesActionTypes.CostlibrariesLoaded: {
      state = {
        ...state,
        costLibraryList: action.payload,
        loaded: true
      };
      break;
    }
    case CostlibrariesActionTypes.CostLibraryCreated: {
      state = {
        ...state,
        costLibraryList: [...state.costLibraryList, action.payload],
        selectedId: action.payload.id
      };
      break;
    }
    case CostlibrariesActionTypes.CostLibraryDeleted: {
      // TODO: Uncomment this when real delete api service get works
      // const index = state.costLibraryList.findIndex(costLibrary => costLibrary.id === action.id);
      // const oldCostLibraries = [...state.costLibraryList];
      // oldCostLibraries.splice(index, 1);

      state = {
        ...state,
        selectedId: null,
        // costLibraryList: oldCostLibraries,
      };
      break;
    }
  }
  return state;
}
