import { CostLibrariesAction, CostLibrariesActionTypes } from './costlibraries.actions';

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

/* tslint:disable:no-empty-interface */
export interface LibraryForSpreadsheet extends CostLibrary {
  costCenters: any[];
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
  spreadsheetList: LibraryForSpreadsheet[];
}

export interface CostLibrariesPartialState {
  readonly [COSTLIBRARIES_FEATURE_KEY]: CostLibrariesState;
}

export const initialState: CostLibrariesState = {
  costLibraryList: [],
  loaded: false,
  spreadsheetList: [],
};

export function costLibrariesReducer(
  state: CostLibrariesState = initialState,
  action: CostLibrariesAction
): CostLibrariesState {
  switch (action.type) {
    case CostLibrariesActionTypes.CostLibrariesLoaded: {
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
      //console.log("CL created:", action.payload.id);
      break;
    }
    case CostLibrariesActionTypes.CostLibrarySelected: {
      state = {
        ...state,
        selectedId: action.id
      };
      //console.log("CL selected:", action.id);
      break;
    }
    case CostLibrariesActionTypes.GotLibraryForSpreadsheet: {
      state = {
        ...state,
        spreadsheetList: [...state.spreadsheetList, action.payload],
        selectedId: action.payload.id
      };
      //console.log("SP recv", action);
      break;
    }
    case CostLibrariesActionTypes.CostLibraryDeleted: {
      const index = state.costLibraryList.findIndex(cl => cl.id === action.id);
      const oldLibs = [...state.costLibraryList];
      oldLibs.splice(index, 1);
      
      state = {
        ...state,
        selectedId: null,
        costLibraryList: oldLibs,
      };
      break;
    }
    case CostLibrariesActionTypes.UpdateCostLibrary: {
      const index = state.costLibraryList.findIndex(x => x.id === action.payload.id);
      const library = state.costLibraryList[index];
      const updated = {
        ...library,
        ...action.payload
      };

      const costLibraryList = [...state.costLibraryList];
      costLibraryList[index] = updated;

      state = {
        ...state,
        costLibraryList: costLibraryList,
      };
      break;
    }
  }
  return state;
}
