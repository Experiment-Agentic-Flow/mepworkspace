import { CostlibrariesAction, CostLibrariesActionTypes } from './costlibraries.actions';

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

export interface CostLibrariesState {
  costLibraryList: CostLibrary[]; // list of Costlibraries; analogous to a sql normalized table
  selectedId?: string | number; // which Costlibraries record has been selected
  loaded: boolean; // has the Costlibraries list been loaded
  error?: any; // last none error (if any)
}

export interface CostLibrariesPartialState {
  readonly [COSTLIBRARIES_FEATURE_KEY]: CostLibrariesState;
}

export const initialState: CostLibrariesState = {
  costLibraryList: [],
  loaded: false
};

export function costLibrariesReducer(
  state: CostLibrariesState = initialState,
  action: CostlibrariesAction
): CostLibrariesState {
  switch (action.type) {
    case CostLibrariesActionTypes.CostlibrariesLoaded: {
      state = {
        ...state,
        costLibraryList: action.payload,
        loaded: true
      };
      break;
    }
    case CostLibrariesActionTypes.CostLibraryCreated: {
      state = {
        ...state,
        costLibraryList: [...state.costLibraryList, action.payload],
        selectedId: action.payload.id
      };
      break;
    }
    case CostLibrariesActionTypes.CostLibraryDeleted: {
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
