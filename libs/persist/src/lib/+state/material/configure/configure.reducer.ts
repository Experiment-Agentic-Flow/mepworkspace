import { ConfigureAction, ConfigureActionTypes } from './configure.actions';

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
  selectedId?: string | number; // which Configure record has been selected
  loaded: boolean; // has the Configure list been loaded
  error?: any; // last none error (if any)
}

export const configureInitialState: ConfigureState = {
  configurelist: [],
  loaded: false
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
        loaded: true
      };
      break;
    }
    case ConfigureActionTypes.ConfigureCreated: {
      const targetConfigure = state.configurelist.find(x => x.id === null);
      targetConfigure.id = action.payload.id;
      targetConfigure.createdDate = action.payload.createdDate;
      state = {
        ...state,
        loaded: true
      };
      break;
    }
    case ConfigureActionTypes.ConfigureDelete: {
      const oldConfigures = [...state.configurelist];
      oldConfigures.splice(action.selectedIndex, 1);
      state = {
        ...state,
        configurelist: oldConfigures,
        loaded: true,
      };
      break;
    }
  }
  return state;
}
