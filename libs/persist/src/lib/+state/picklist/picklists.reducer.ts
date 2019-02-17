import { PicklistsAction, PicklistsActionTypes } from './picklists.actions';
 
export const PICKLISTS_FEATURE_KEY = 'picklists';

/**
 * Interface for the 'Picklists' data used in
 *  - PicklistsState, and
 *  - picklistsReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */

export interface SystemSetupPayload
    {
        estimateId: string;
        context: string;
        systems: SystemSetupViewModel[];
    }


export interface SystemSetupViewModel
    {
        id: string;
        context: string;
        publish: boolean;
        estimateId: string;
        name: string;
        color: string;
        uom: string;
        createdDate: Date | string | null;
        modifiedDate: Date | string | null;
        delete: boolean;
        pickLists: PickListSetupViewModel[];
        update: boolean; // used in app to indicate if this object is in update mode
    }

export interface PickListSetupViewModel
    {
        id: string;
        context: string;
        name: string;
        used: boolean;
        imageBase64: string;
        estimateId: string;
        createdDate: Date | string | null;
        modifiedDate: Date | string | null;
    }

export interface PicklistsState {
  list: SystemSetupViewModel[]; // list of Picklists; analogous to a sql normalized table
  selectedId?: string | number; // which Picklists record has been selected
  loaded: boolean; // has the Picklists list been loaded
  error?: any; // last none error (if any)

  loadedFlat: boolean;  // has the Configure list been loaded

  systemListByEstimtate: SystemSetupViewModel; // list of Configure; analogous to a sql normalized table
  systemListByContext: SystemSetupViewModel; // list of Configure; analogous to a sql normalized table
  loadedSystemEstimate: boolean; // have the Systems for Estimate list been loaded

}

export interface PicklistsPartialState {
  readonly [PICKLISTS_FEATURE_KEY]: PicklistsState;
}

export const initialPicklistState: PicklistsState = {
  list: null,
  loaded: false,
  loadedFlat: false,
  systemListByEstimtate: null,
  systemListByContext: null,
  loadedSystemEstimate: false,

};

export function picklistsReducer(state: PicklistsState = initialPicklistState, action: PicklistsAction): PicklistsState {
  switch (action.type) {
    case PicklistsActionTypes.PicklistsLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }
    case PicklistsActionTypes.CreateSystem: { 
      state = {
        ...state,
      // loadedSystemEstimate: false
      loaded: false
      };
      break;
    }
    case PicklistsActionTypes.CreateSystemCreated: { 
      state = {
        ...state,
        list: action.payload,
        //loadedSystemEstimate: true
        loaded: true
      };
      break;
    }
    case PicklistsActionTypes.DeleteSystem: { 
      state = {
        ...state,
        //loadedSystemEstimate: false
        loaded: false
      };
      break;
    }
    case PicklistsActionTypes.DeleteSystemDeleted: { 
      state = {
        ...state,
        list: action.payload,
        //loadedSystemEstimate: true
        loaded: true
      };
      break;
    } 
       
  }

  return state;
}
