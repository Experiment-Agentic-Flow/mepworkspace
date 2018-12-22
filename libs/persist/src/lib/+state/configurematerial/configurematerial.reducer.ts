import { ConfigureMaterialAction, ConfigureMaterialActionTypes } from './configurematerial.actions';
import { FlatConfigMaterialView } from '../../ticksheet/models/flatConfigMaterial.model';
import { TakeoffPartView } from '../../ticksheet/models/takeoffPart.model';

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
  configuremateriallist: ConfigureMaterialView[]; // list of Configure; analogous to a sql normalized table
  configurematerialflatlist: FlatConfigMaterialView[]; //list of flattened configure that ticksheet binds to
  selectedId?: string | number; // which Configure record has been selected
  loaded: boolean; // has the Configure list been loaded

  selectedFlatId?: string | number; // which Configure record has been selected
  loadedFlat: boolean; // has the Configure list been loaded
  loadedConfigureMaterialParts: boolean; // has the parts list been loaded

  error?: any; // last none error (if any)
  selectedMaterialJointId?: string;
  configureMaterialPartsList: TakeoffPartView[];
  selectedTakeoffItemId?: string;
  selectedItemSizes: string[];
  selectedItemSize: string;
  selectedItemPrice: number | null;
  selectedItemLabor: number | null;
}

export const configureMaterialInitialState: ConfigureMaterialState = {
  configuremateriallist: [],
  configurematerialflatlist: [],
  loaded: false,
  loadedFlat: false,
  loadedConfigureMaterialParts: false,
  configureMaterialPartsList: [],
  selectedItemSizes: [],
  selectedItemSize: '',
  selectedItemPrice: null,
  selectedItemLabor: null
};

export function configureReducer(
  state: ConfigureMaterialState = configureMaterialInitialState,
  action: ConfigureMaterialAction
): ConfigureMaterialState {
  switch (action.type) {
    case ConfigureMaterialActionTypes.ConfigureMaterialLoaded: {
      state = {
        ...state,
        configuremateriallist: action.payload,
        loaded: true,
        loadedFlat: false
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
    case ConfigureMaterialActionTypes.ConfigureMaterialCreated: { 
      const oldConfigureMaterials = [...state.configuremateriallist];
      oldConfigureMaterials.unshift(action.payload);
      state = {
        ...state,
        //configurelist: [...state.configurelist, action.payload],
        configuremateriallist: oldConfigureMaterials,
       loaded: true,
       loadedFlat: false
      };
      break;
    }
    case ConfigureMaterialActionTypes.EditConfigureMaterial: {
      const targetConfigureIndex = state.configuremateriallist.findIndex(x => x.id === action.payload.id);
      const configure = state.configuremateriallist[targetConfigureIndex];
      const updatedConfigure = {
      ...configure,
       ...action.payload
       };     
      const configuremateriallist = [...state.configuremateriallist];   
      configuremateriallist[targetConfigureIndex] = updatedConfigure;
           
      state  = {
      ...state,
      configuremateriallist: configuremateriallist,
      loaded: true,
      loadedFlat: false
      };
      break;
    }
    case ConfigureMaterialActionTypes.ConfigureMaterialDelete: {
      const oldConfigureMaterials = [...state.configuremateriallist];
      const targetConfigureIndex = state.configuremateriallist.findIndex(x => x.id === action.configureId);
      oldConfigureMaterials.splice(targetConfigureIndex, 1);
      state = {
        ...state,
        configuremateriallist: oldConfigureMaterials,
        loaded: true, 
        loadedFlat: false
      };
      break;
    }
    case ConfigureMaterialActionTypes.ConfigureMaterialSelected: {
      state = {
        ...state,
        selectedMaterialJointId: action.id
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
        selectedMaterialJointId: null
      };
      break;
    }
    case ConfigureMaterialActionTypes.SelectedItemPriceLoaded: {
      let price = null;
      let labor = null;
      if (action.priceData) {
        price = action.priceData.price;
        labor = action.priceData.labor;
      }
      state = {
        ...state,
        selectedItemPrice: price,
        selectedItemLabor: labor,
        selectedItemSize: action.size
      }
    }
  }
  return state;
}
