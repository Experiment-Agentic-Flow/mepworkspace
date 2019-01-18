import { ConfigureMaterialAction, ConfigureMaterialActionTypes } from './configurematerial.actions';
import { FlatConfigMaterialView } from '../../ticksheet/models/flatConfigMaterial.model';
import { TakeoffPartView } from '../../ticksheet/models/takeoffPart.model';
import { PricingViewModel } from '../../item/models/pricingview-model';
import { ConfigureItemView } from '@hcworkspace/persist';

/**
 * Interface for the 'Configure' data used in
 *  - ConfigureState, and
 *  - configureReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */

export interface ConfigureMaterialView {
  id: string;
  systemName: string;
  systemColor: string;
  materialJointList: MaterialJoint[];
  createdDate: Date | string | null;
  modifiedDate: Date | string | null;
  estimateid: string;
  context: string;
  update: boolean; // used in app to indicate if this object is in update mode
}

export interface MaterialJoint {
  id: string;
  materialId: number;
  materialName: string;
  base64ImageMaterial: string;
  jointId: number;
  jointName: string;
  used: boolean;
}

export interface ConfigureMaterialState {
  configuremateriallistByEstimtate: ConfigureMaterialView[]; // list of Configure; analogous to a sql normalized table
  configuremateriallistByContext: ConfigureMaterialView[]; // list of Configure; analogous to a sql normalized table
  configurematerialflatlist: FlatConfigMaterialView[]; //list of flattened configure that ticksheet binds to
  selectedId?: string | number; // which Configure record has been selected
  loadedConfigureMaterialEstimate: boolean; // has the Configure Material for Estimate list been loaded
  loadedConfigureMaterialsContext: boolean; // has the Configure Material list by Context been loaded
  loadedConfigureItemsContext: boolean; // has Configure Item list by context been loaded
  selectedFlatId?: string | number; // which Configure record has been selected
  loadedFlat: boolean; // has the Configure list been loaded
  loadedConfigureMaterialParts: boolean; // has the parts list been loaded
  error?: any; // last none error (if any)
  selectedMaterialJointId?: string;
  configureMaterialPartsList: TakeoffPartView[];
  configureitemlistByContext: ConfigureItemView [];
  selectedTakeoffItemId?: string;
  selectedItemSizes: string[];
  selectedItemSize: string;
  takeoffItemPricing: PricingViewModel
}

export const configureMaterialInitialState: ConfigureMaterialState = {
  configuremateriallistByEstimtate: [],
  configuremateriallistByContext: [],
  configureitemlistByContext: [],
  configurematerialflatlist: [],
  loadedConfigureMaterialEstimate: false,
  loadedConfigureMaterialsContext: false,
  loadedConfigureItemsContext: false,
  loadedFlat: false,
  loadedConfigureMaterialParts: false,
  configureMaterialPartsList: [],
  selectedItemSizes: [],
  selectedItemSize: '',
  takeoffItemPricing: null
};

export function configureReducer(
  state: ConfigureMaterialState = configureMaterialInitialState,
  action: ConfigureMaterialAction
): ConfigureMaterialState {
  switch (action.type) {
    case ConfigureMaterialActionTypes.ConfigureMaterialLoadedByEstimate: {
      state = {
        ...state,
        configuremateriallistByEstimtate: action.payload,
        loadedConfigureMaterialEstimate: true
      };
      break;
    }
    case ConfigureMaterialActionTypes.ConfigureMaterialLoadedByContext: {
      state = {
        ...state,
        configuremateriallistByContext: action.payload,
        loadedConfigureMaterialsContext: true 
      };
      break;
    }
    case ConfigureMaterialActionTypes.ConfigureMaterialLoadedFlat: {
      state = {
        ...state,
        configurematerialflatlist: action.payload,
        loadedFlat: true
      };
      break;
    }
    case ConfigureMaterialActionTypes.ConfigureMaterialPartsLoaded: {
      state = {
        ...state,
        configureMaterialPartsList: action.payload,
        loadedConfigureMaterialParts: true
      }
      break;
    }
    case ConfigureMaterialActionTypes.ConfigureItemLoadedByContext: {
      state = {
        ...state,
        configureitemlistByContext: action.payload,
        loadedConfigureItemsContext: true
      }
      break;
    }
    case ConfigureMaterialActionTypes.CreateConfigureMaterial: { 
      state = {
        ...state,
       loadedConfigureMaterialEstimate: false
      };
      break;
    }
    case ConfigureMaterialActionTypes.ConfigureMaterialCreated: { 
      const oldConfigureMaterials = [...state.configuremateriallistByEstimtate];
      oldConfigureMaterials.unshift(action.payload);
      state = {
        ...state,
        //configurelist: [...state.configurelist, action.payload],
        configuremateriallistByEstimtate: oldConfigureMaterials,
       loadedConfigureMaterialEstimate: true,
       loadedFlat: false
      };
      break;
    }
    case ConfigureMaterialActionTypes.EditConfigureMaterial: {
      const targetConfigureIndex = state.configuremateriallistByEstimtate.findIndex(x => x.id === action.payload.id);
      const configure = state.configuremateriallistByEstimtate[targetConfigureIndex];
      const updatedConfigure = {
      ...configure,
       ...action.payload
       };     
      const configuremateriallist = [...state.configuremateriallistByEstimtate];   
      configuremateriallist[targetConfigureIndex] = updatedConfigure;
           
      state  = {
      ...state,
      configuremateriallistByEstimtate: configuremateriallist,
      loadedConfigureMaterialEstimate: true,
      loadedFlat: false
      };
      break;
    }
    case ConfigureMaterialActionTypes.ConfigureMaterialDelete: { 
      state = {
        ...state,
       loadedConfigureMaterialEstimate: false
      };
      break;
    }
    case ConfigureMaterialActionTypes.ConfigureMaterialDeleted: {
      const oldConfigureMaterials = [...state.configuremateriallistByEstimtate];
      const targetConfigureIndex = state.configuremateriallistByEstimtate.findIndex(x => x.id === action.configureId);
      oldConfigureMaterials.splice(targetConfigureIndex, 1);
      state = {
        ...state,
        configuremateriallistByEstimtate: oldConfigureMaterials,
        loadedConfigureMaterialEstimate: true, 
        loadedFlat: false
      };
      break;
    }
    case ConfigureMaterialActionTypes.ConfigureMaterialSelected: {
      state = {
        ...state,
        selectedId: action.configureMaterialId,
        selectedMaterialJointId: action.materialJointId
      };
      break;
    }
    case ConfigureMaterialActionTypes.TakeoffItemSelected: {
      const target = state.configureMaterialPartsList.find( x => x.fittingEntryId === action.id);
      state = {
        ...state,
        selectedTakeoffItemId: action.id,
        selectedItemSizes: target.sizes
      };
      break;
    }
    case ConfigureMaterialActionTypes.ResetSelectedMaterial: {
      state = {
        ...state, 
        selectedItemSizes: [],
        configureMaterialPartsList: [],
        loadedConfigureMaterialParts: false,
        selectedId: null,
        selectedMaterialJointId: null
      };
      break;
    }
    case ConfigureMaterialActionTypes.SelectedItemPriceLoaded: {
      state = {
        ...state,
        takeoffItemPricing: action.priceData,
        selectedItemSize: action.size
      }
    };
    break;
    case ConfigureMaterialActionTypes.UnloadPricing: {
      state = {
        ...state,
        takeoffItemPricing: null
      }
    }
    break;
    case ConfigureMaterialActionTypes.CreateNewItem: {
      state = {
        ...state, 
        loadedConfigureMaterialParts: false,
      };
      break;
    }
    case ConfigureMaterialActionTypes.CreateNewBDItem: {
      state = {
        ...state, 
        loadedConfigureMaterialParts: false,
      };
      break;
    }
    case ConfigureMaterialActionTypes.CustomItemAdded: {
      state = {
        ...state, 
        loadedConfigureMaterialParts: true,
      };
      break;
    }
    };
    break;
    case ConfigureMaterialActionTypes.ReloadConfigureMaterialForEstimate: {
      state = {
        ...state,
        loadedConfigureMaterialEstimate: false
      }
    };
    break;
  }
  return state;
}
