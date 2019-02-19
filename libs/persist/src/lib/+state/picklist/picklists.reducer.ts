import { PicklistsAction, PicklistsActionTypes } from './picklists.actions';
import { FlatSystemsView } from '../../ticksheet/models/flatSystem.model';
import { TakeoffPartView } from '../../ticksheet/models/takeoffPart.model';
import { PricingViewModel } from '../../item/models/pricingview-model';

export const PICKLISTS_FEATURE_KEY = 'picklists';

/**
 * Interface for the 'Picklists' data used in
 *  - PicklistsState, and
 *  - picklistsReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Entity {}

export interface PicklistsState {
  

  list: Entity[]; // list of Picklists; analogous to a sql normalized table
  selectedId?: string | number; // which Picklists record has been selected
  loaded: boolean; // has the Picklists list been loaded
  error?: any; // last none error (if any)

  listFlatSystems: FlatSystemsView[];
  loadedFlatSystems: boolean;
  takeoffPicklistId: string;
  loadedTakeoffParts: boolean;
  listTakeoffParts: TakeoffPartView[];
  selectedTakeoffItemId: string;
  selectedItemSizes: string[];
  selectedItemSize: string;
  takeoffItemPricing: PricingViewModel
}

export interface PicklistsPartialState {
  readonly [PICKLISTS_FEATURE_KEY]: PicklistsState;
}

export const initialPicklistState: PicklistsState = {
  list: [],
  loaded: false,
  listFlatSystems: [],
  loadedFlatSystems: false,
  takeoffPicklistId: null,
  loadedTakeoffParts: false,
  listTakeoffParts: [],
  selectedTakeoffItemId: null,
  selectedItemSizes: [],
  selectedItemSize: '',
  takeoffItemPricing: null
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
    case PicklistsActionTypes.FlatSystemsLoaded: {
      state = {
        ...state,
        listFlatSystems: action.payload,
        loadedFlatSystems: true
      };
      break;
    }
    case PicklistsActionTypes.TakeoffPicklistSelected: {
      state = {
        ...state,
        takeoffPicklistId: action.payload,
        loadedTakeoffParts: false
      }
      break;
    }
    case PicklistsActionTypes.PartsLoaded: {
      state = {
        ...state,
        loadedTakeoffParts: true,
        listTakeoffParts: action.payload
      }
      break;
    }
    case PicklistsActionTypes.TakeoffItemSelected: {
      const target = state.listTakeoffParts.find( x => x.fittingEntryId === action.payload);
      state = {
        ...state,
        selectedTakeoffItemId: action.payload,
        selectedItemSizes: target.sizes
      };
      break;
    }
    case PicklistsActionTypes.CreateNewItem: {
      state = {
        ...state, 
        loadedTakeoffParts: false
      };
      break;      
    }
    case PicklistsActionTypes.CustomItemAdded: {
      state = {
        ...state, 
        loadedTakeoffParts: true,
      };
      break;      
    };
    case PicklistsActionTypes.CreateNewBDItem: {
      state = {
        ...state, 
        loadedTakeoffParts: false,
      };
      break;
    }
    case PicklistsActionTypes.SelectedItemPriceLoaded: {
      state = {
        ...state,
        takeoffItemPricing: action.priceData,
        selectedItemSize: action.size
      }
      break;
    };
    
    case PicklistsActionTypes.UnloadPricing: {
      state = {
        ...state,
        takeoffItemPricing: null
      }
      break;
    }

    case PicklistsActionTypes.ResetSelectedPicklist: {
      state = {
        ...state, 
        selectedItemSizes: [],
        listTakeoffParts: [],
        loadedTakeoffParts: false,
        takeoffPicklistId: null
      };
      break;
    }    

    case PicklistsActionTypes.CustomSizeAdded: {
      state = {
        ...state, 
        selectedItemSizes: action.sizes
      };
      break;
    }    
  }
  return state;
}
