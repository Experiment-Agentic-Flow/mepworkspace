import { ConfigureAction, ConfigureActionTypes } from './configure.actions';
import { FlatConfigView } from '../../../ticksheet/models/flatConfig.model';
import { TakeoffPartView } from '../../../ticksheet/models/takeoffPart.model';

/**
 * Interface for the 'Configure' data used in
 *  - ConfigureState, and
 *  - configureReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */

export interface Configure {
  id: string;
  systemName: string;
  systemColor: string;
  materialJointList: MaterialJoint[];
  createdDate: Date | string | null;
  modifiedDate: Date | string | null;
  estimateid: string;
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

export interface ConfigureState {
  configurelist: Configure[]; // list of Configure; analogous to a sql normalized table
  configureFlatlist: FlatConfigView[]; //list of flattened configure that ticksheet binds to
  selectedId?: string | number; // which Configure record has been selected
  loaded: boolean; // has the Configure list been loaded

  selectedFlatId?: string | number; // which Configure record has been selected
  loadedFlat: boolean; // has the Configure list been loaded
  loadedSystemMaterialParts: boolean; // has the parts list been loaded

  error?: any; // last none error (if any)
  selectedMaterialJointId?: string;
  systemMaterialPartsList: TakeoffPartView[];
  selectedTakeoffItemId?: string;
  selectedItemSizes: string[];
}

export const configureInitialState: ConfigureState = {
  configurelist: [],
  configureFlatlist: [],
  loaded: false,
  loadedFlat: false,
  loadedSystemMaterialParts: false,
  systemMaterialPartsList: [],
  selectedItemSizes: []
};

export function configureReducer(
  state: ConfigureState = configureInitialState,
  action: ConfigureAction
): ConfigureState {
  switch (action.type) {
    case ConfigureActionTypes.ConfigureLoaded: {
      state = {
        ...state,
        configurelist: action.payload,
        loaded: true,
        loadedFlat: false
      };
      break;
    }
    case ConfigureActionTypes.ConfigureLoadedFlat: {
      state = {
        ...state,
        configureFlatlist: action.payload,
        loadedFlat: true
      };
      break;
    }
    case ConfigureActionTypes.SystemMaterialPartsLoaded: {
      state = {
        ...state,
        systemMaterialPartsList: action.payload,
        loadedSystemMaterialParts: true
      }
      break;
    }
    case ConfigureActionTypes.ConfigureCreated: { 
      const oldConfigures = [...state.configurelist];
      oldConfigures.unshift(action.payload);
      state = {
        ...state,
        //configurelist: [...state.configurelist, action.payload],
        configurelist: oldConfigures,
       loaded: true,
       loadedFlat: false
      };
      break;
    }
    case ConfigureActionTypes.EditConfigure: {
      const targetConfigureIndex = state.configurelist.findIndex(x => x.id === action.payload.id);
      const configure = state.configurelist[targetConfigureIndex];
      const updatedConfigure = {
      ...configure,
       ...action.payload
       };     
      const configurelist = [...state.configurelist];   
      configurelist[targetConfigureIndex] = updatedConfigure;
           
      state  = {
      ...state,
      configurelist: configurelist,
      loaded: true,
      loadedFlat: false
      };
      break;
    }
    case ConfigureActionTypes.ConfigureDelete: {
      const oldConfigures = [...state.configurelist];
      const targetConfigureIndex = state.configurelist.findIndex(x => x.id === action.configureId);
      oldConfigures.splice(targetConfigureIndex, 1);
      state = {
        ...state,
        configurelist: oldConfigures,
        loaded: true, 
        loadedFlat: false
      };
      break;
    }
    case ConfigureActionTypes.SystemMaterialSelected: {
      state = {
        ...state,
        selectedMaterialJointId: action.id
      };
      break;
    }
    case ConfigureActionTypes.TakeoffItemSelected: {
      const target = state.systemMaterialPartsList.find( x => x.fittingEntryId === action.id);
      state = {
        ...state,
        selectedTakeoffItemId: action.id,
        selectedItemSizes: target.sizes
      };
      break;
    }
    case ConfigureActionTypes.ResetSelectedMaterial: {
      state = {
        ...state, 
        selectedItemSizes: [],
        systemMaterialPartsList: [],
        loadedSystemMaterialParts: false,
        selectedMaterialJointId: null
      }
    }
  }
  return state;
}
