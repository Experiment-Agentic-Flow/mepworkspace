import { Discriminator } from '@hcworkspace/adminpicklist';
import { ContextSetting } from './../../item/models/picklist.model';
import { PicklistsAction, PicklistsActionTypes } from './picklists.actions';
import { FlatSystemsView } from '../../ticksheet/models/flatSystem.model';
import { TakeoffPartView } from '../../ticksheet/models/takeoffPart.model';
import { PricingViewModel } from '../../item/models/pricingview-model';
import { MeasurementSystem } from '@hcworkspace/data-models/estimate-models';

export const PICKLISTS_FEATURE_KEY = 'picklists';

/**
 * Interface for the 'Picklists' data used in
 *  - PicklistsState, and
 *  - picklistsReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */

export interface SystemSetupPayload {
  estimateId: string;
  context: ContextSetting;
  systems: SystemSetupViewModel[];
  discriminator?: Discriminator;
}

export interface SystemSetupViewModel {
  id: string;
  context: ContextSetting;
  estimateId: string;
  name: string;
  color: string;
  createdDate: Date | string | null;
  modifiedDate: Date | string | null;
  delete: boolean;
  pickLists: PickListSetupViewModel[];
  update: boolean; // used in app to indicate if this object is in update mode
  jobItem: boolean;
  measurementSystem: MeasurementSystem;
  originalSeedSystemId: string;
  discriminator: Discriminator;
}

export interface PickListSetupViewModel {
  id: string;
  context: ContextSetting;
  name: string;
  used: boolean;
  imageBase64: string;
  estimateId: string;
  tid: string;
  createdDate: Date | string | null;
  modifiedDate: Date | string | null;
  jobItem: boolean;
  discriminator: Discriminator;
}

export interface PicklistsState {
  list: SystemSetupViewModel[]; // list of Picklists; analogous to a sql normalized table
  selectedId?: string | number; // which Picklists record has been selected
  loaded: boolean; // has the Picklists list been loaded
  listPicklistForTenant: PickListSetupViewModel[];
  loadedPicklistForTenant: boolean; //has the Picklists for tenant been loaded
  error?: any; // last none error (if any)
  listFlatSystems: FlatSystemsView[];
  loadedFlatSystems: boolean;
  takeoffPicklistId: string;
  loadedTakeoffParts: boolean;
  listTakeoffParts: TakeoffPartView[];
  selectedTakeoffItemId: string;
  selectedItemSizes: string[];
  selectedItemSize: string;
  takeoffItemPricing: PricingViewModel;
  creating: boolean;
  customItemId: string;
  isCreatingJobItem: boolean; //for spinner
  isGettingPricing: boolean; //for spinner

}

export interface PicklistsPartialState {
  readonly [PICKLISTS_FEATURE_KEY]: PicklistsState;
}

export const initialPicklistState: PicklistsState = {
  list: [],
  loaded: false,
  listPicklistForTenant: [],
  loadedPicklistForTenant: false,
  listFlatSystems: [],
  loadedFlatSystems: false,
  takeoffPicklistId: null,
  loadedTakeoffParts: false,
  listTakeoffParts: [],
  selectedTakeoffItemId: null,
  selectedItemSizes: [],
  selectedItemSize: null,
  takeoffItemPricing: null,
  creating: false,
  customItemId: null,
  isCreatingJobItem: false,
  isGettingPricing: false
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
    case PicklistsActionTypes.PicklistsLoadedForTenant: {
      state = {
        ...state,
        listPicklistForTenant: action.payload,
        loadedPicklistForTenant: true
      };
      break;
    }
    case PicklistsActionTypes.CreateSystem: {
      state = {
        ...state,
        creating: true
      };
      break;
    }
    case PicklistsActionTypes.CreateSystemCreated: {
      state = {
        ...state,
        list: action.payload,
        loaded: true,
        creating: false
      };
      break;
    }
    case PicklistsActionTypes.DeleteSystemDeleted: {
      const systemsBeforeReduced = [...state.list];
      const deletedRecIndex = action.payload.findIndex(x => x.delete === true);
      systemsBeforeReduced.splice(deletedRecIndex, 1);
      state = {
        ...state,
        list: systemsBeforeReduced,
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
      const clearLoaded = action.payload === state.takeoffPicklistId ? false : true;
      state = {
        ...state,
        takeoffPicklistId: action.payload,
        loadedTakeoffParts: false,
        listTakeoffParts: clearLoaded ? null : state.listTakeoffParts
      }
      break;
    }
    case PicklistsActionTypes.PartsLoaded: {
      state = {
        ...state,
        loadedTakeoffParts: true,
        listTakeoffParts: action.payload,
      }
      break;
    }
    case PicklistsActionTypes.SetItemSizeList: {
      const target = state.listTakeoffParts.find(x => x.fittingEntryId === action.payload);
      state = {
        ...state,
        selectedTakeoffItemId: action.payload,
        selectedItemSizes: target.sizes
      };
      break;
    }
    case PicklistsActionTypes.TakeoffItemSelected: {
      const target = state.listTakeoffParts.find(x => x.fittingEntryId === action.payload);
      state = {
        ...state,
        selectedTakeoffItemId: action.payload,
        selectedItemSizes: target.sizes,
        isCreatingJobItem: false
        // customItemId: null
      };
      break;
    }
    case PicklistsActionTypes.CreateNewItem: {
      state = {
        ...state,
        customItemId: null
      };
      break;
    }
    case PicklistsActionTypes.CustomItemAdded: {
      state = {
        ...state,
        customItemId: action.payload,
        isCreatingJobItem: false
      };
      break;
    };
    case PicklistsActionTypes.ItemSizeSelected: {
      state = {
        ...state,
        isGettingPricing: true
      };
      break;
    };
    case PicklistsActionTypes.SelectedItemPriceLoaded: {
      state = {
        ...state,
        takeoffItemPricing: action.priceData,
        selectedItemSize: action.size,
        isGettingPricing: false
      }
      break;
    };
    case PicklistsActionTypes.CreateNewBDItem: {
      state = {
        ...state,
        loadedTakeoffParts: false,
      };
      break;
    }

    case PicklistsActionTypes.CreateNewJobItem: {
      state = {
        ...state,
        isCreatingJobItem: true
      };
      break;
    }
    case PicklistsActionTypes.ResetSelectedSize: {
        state = {
          ...state,
          selectedItemSize: null,
          selectedItemSizes: []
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

      const targetId = state.listTakeoffParts.findIndex(x => x.fittingEntryId === state.selectedTakeoffItemId);
      const target = state.listTakeoffParts.splice(targetId, 1);
      target[0].sizes = action.sizes;
      const newPartsList = state.listTakeoffParts;
      newPartsList.push(target[0]);

      state = {
        ...state,
        selectedItemSizes: action.sizes,
        listTakeoffParts: newPartsList
      };
      break;
    }

    case PicklistsActionTypes.StartGettingPricing: {
      state = {
        ...state,
        isGettingPricing: true
      }
      break;
    }
  }
  return state;
}
