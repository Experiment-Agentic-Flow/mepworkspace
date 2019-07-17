import { CostLibrariesAction, CostLibrariesActionTypes } from './costlibraries.actions';

export const COSTLIBRARIES_FEATURE_KEY = 'costlibraries';

/**
 * Interface for the 'Costlibraries' data used in
 *  - CostlibrariesState, and
 *  - costlibrariesReducer
 *
 *  Note: replace if already defined in another module
 */

 // TODO: (ED - 061719) Need to rectify these with the LibraryDataDto objects. 
 // Did we decide CostLibrary needed to be in the store?  Not sure it does. 

/* tslint:disable:no-empty-interface */
export interface CostLibrary {
  id: string; //uniqueid
  name: string;
  isOnline: boolean;
}

/* tslint:disable:no-empty-interface */
export interface LibraryForSpreadsheet extends CostLibrary {
  // TODO: Correct type
  costCenters: any[];
  // TODO: Other props
}

// this model is used to bind the data to the edit and create cost library
export class CostLibraryViewModel implements CostLibrary {
  constructor() {
    this.name = '';  
    this.isOnline = false;
  }

  id: string; //uniqueid
  name: string;
  isOnline: boolean;
}

export interface CostLibrariesState {
  // The list is updated everytime libraries are loaded
  costLibraryList: CostLibrary[]; // list of Costlibraries; analogous to a sql normalized table
  loaded: boolean; // has the Costlibraries list been loaded
  error?: any; // last none error (if any)
  // Spreadsheet of clicked library; must be updated along w/ the library
  spreadsheet?: LibraryForSpreadsheet;
  // Which library is just created? It's different than selectedId
  createdId?: string | number; 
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
        createdId: action.payload.id
      };
      //console.log("CL created:", action.payload.id);
      break;
    }
    case CostLibrariesActionTypes.CostLibraryCreateError: {
      state = {
        ...state,
        // costLibraryList: [...state.costLibraryList, action.payload],
        error: action.payload
      };
      //console.log("CL created:", action.payload.id);
      break;
    }
    case CostLibrariesActionTypes.GotLibraryForSpreadsheet: {
      state = {
        ...state,
        spreadsheet: action.payload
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
        costLibraryList: oldLibs,
      };
      break;
    }
    case CostLibrariesActionTypes.UpdateCostLibrary: {
      // Update the library
      let index = state.costLibraryList.findIndex(x => x.id === action.id);
      const library = state.costLibraryList[index];
      const updatedLibrary = {
        ...library,
        // TODO: Copy updated props or phase out +state/costlibraries
        //...action.payload
      };

      const costLibraryList = [...state.costLibraryList];
      costLibraryList[index] = updatedLibrary;

      // Update its spreadsheet
      const updatedSpreadsheet = {
        ...state.spreadsheet,
        // TODO: Copy updated props or phase out +state/costlibraries
        //...action.payload
      };

      // Put them back together
      state = {
        ...state,
        costLibraryList: costLibraryList,
        spreadsheet: updatedSpreadsheet
      };
      break;
    }
  }
  return state;
}
