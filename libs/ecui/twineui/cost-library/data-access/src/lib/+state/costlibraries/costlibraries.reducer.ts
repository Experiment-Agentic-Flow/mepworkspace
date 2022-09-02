import { CostLibrariesAction, CostLibrariesActionTypes } from './costlibraries.actions';
import { CostCenterDto } from '@hcworkspace/ecui/shared/cost-library/data-access';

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
  WorkBreakDownTypeIds?: string[];
  costCenters?: CostCenterDto[];
}

/* tslint:disable:no-empty-interface */
export interface LibraryForSpreadsheet extends CostLibrary {
  // TODO: Correct type
  costCenters: any[];
  // TODO: Other props
}

// this model is used to bind the data to the edit and create cost library
// export class CostLibraryViewModel implements CostLibrary {
//   constructor() {
//     this.name = '';
//     this.isOnline = false;
//   }

//   id: string; //uniqueid
//   name: string;
//   isOnline: boolean;
// }

export interface CostLibrariesState {
  // The list is updated everytime libraries are loaded
  costLibraryList: CostLibrary[]; // list of Costlibraries; analogous to a sql normalized table
  loaded: boolean; // has the Costlibraries list been loaded
  error?: any; // last none error (if any)
  deleteError?: any;
  updateError?: any;
  loadError?: any;
  // Spreadsheet of clicked library; must be updated along w/ the library
  spreadsheet?: LibraryForSpreadsheet;
  // Which library is just created? It's different than selectedId
  createdId?: string | number;
  created?: CostLibrary;
  deletedLibraryId?: string;
  updated?: any;
}

export interface CostLibrariesPartialState {
  readonly [COSTLIBRARIES_FEATURE_KEY]: CostLibrariesState;
}

export const initialState: CostLibrariesState = {
  costLibraryList: [],
  loaded: false,
  created: undefined,
  deleteError: undefined,
  updateError: undefined,
  error: undefined,
  loadError: undefined,
  updated: undefined
};

export function costLibrariesReducer(
  state: CostLibrariesState = initialState,
  action: CostLibrariesAction
): CostLibrariesState {
  switch (action.type) {
    case CostLibrariesActionTypes.LoadCostLibraries: {
      state = {
        ...state,
        loaded: false,
        deleteError: undefined,
        updateError: undefined,
        error: undefined,
        loadError: undefined
      };
      break;
    }
    case CostLibrariesActionTypes.CostLibrariesLoaded: {
      state = {
        ...state,
        costLibraryList: action.payload,
        loaded: true,
        loadError: undefined,
        deleteError: undefined
      };
      break;
    }
    case CostLibrariesActionTypes.CostLibrariesLoadError: {
      state = {
        ...state,
        loadError: action.payload,
      };
      break;
    }
    case CostLibrariesActionTypes.CostLibraryCreated: {
      state = {
        ...state,
        costLibraryList: [...state.costLibraryList, action.payload],
        createdId: action.payload.id,
        created: action.payload,
      };
      //console.log("CL created:", action.payload.id);
      break;
    }
    case CostLibrariesActionTypes.CostLibraryCreateError: {
      state = {
        ...state,
        // costLibraryList: [...state.costLibraryList, action.payload],
        error: action.payload,
      };
      //console.log("CL created:", action.payload.id);
      break;
    }
    case CostLibrariesActionTypes.GotLibraryForSpreadsheet: {
      state = {
        ...state,
        spreadsheet: action.payload,
      };
      //console.log("SP recv", action);
      break;
    }
    case CostLibrariesActionTypes.CostLibraryDeleted: {
      const index = state.costLibraryList.findIndex((cl) => cl.id === action.id);
      const oldLibs = [...state.costLibraryList];
      oldLibs.splice(index, 1);

      state = {
        ...state,
        costLibraryList: oldLibs,
        deletedLibraryId: action.id,
        deleteError: undefined
      };
      break;
    }
    case CostLibrariesActionTypes.ClearDeletedLibrary: {
      state = {
        ...state,
        deletedLibraryId: undefined,
        deleteError: undefined
      };
      break;
    }
    case CostLibrariesActionTypes.CostLibraryDeleteError: {
      state = {
        ...state,
        deleteError: action.payload,
      };
      break;
    }
    case CostLibrariesActionTypes.CostLibraryUpdated: {
      state = {
        ...state,
        updated: action.payload,
      };
      break;
    }
    case CostLibrariesActionTypes.CostLibraryUpdateError: {
      state = {
        ...state,
        updateError: action.payload,
        updated: undefined
      };
      break;
    }
    case CostLibrariesActionTypes.ClearCostLibraryError: {
      state = {
        ...state,
        loadError: undefined,
        deleteError: undefined,
        error: undefined,
        updateError: undefined
      };
      break;
    }
  }
  return state;
}
