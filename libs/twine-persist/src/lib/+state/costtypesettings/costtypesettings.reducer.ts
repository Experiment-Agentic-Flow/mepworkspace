import { CosttypesettingsAction, CosttypesettingsActionTypes } from './costtypesettings.actions';

export const COSTTYPESETTINGS_FEATURE_KEY = 'costtypesettings';

/**
 * Interface for the 'Costtypesettings' data used in
 *  - CosttypesettingsState, and
 *  - costtypesettingsReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface CosttypeSettings { 
  id: string;
  name: string;
  lastmodifiedby: string;
  createdon: Date;
  datemodified: Date;
}

export interface CosttypesettingsState {
  content: CosttypeSettings;
  list: CosttypeSettings[]; // list of Costtypesettings; analogous to a sql normalized table
  selectedId?: string | number; // which Costtypesettings record has been selected
  loaded: boolean; // has the Costtypesettings list been loaded
  error?: any; // last none error (if any)
  defaultContent:CosttypeSettings;
}

export interface CosttypesettingsPartialState {
  readonly [COSTTYPESETTINGS_FEATURE_KEY]: CosttypesettingsState;
}

export const initialCosttypeSettingsState: CosttypesettingsState = {
  list: [],
  loaded: false,
  content: undefined,
  defaultContent: {
    id: '0',
    name: 'Labor Demo',
    createdon: new Date(),
    datemodified: new Date(),
    lastmodifiedby: 'Labor Demo'
  }
};

export function costtypesettingsReducer(
  state: CosttypesettingsState = initialCosttypeSettingsState,
  action: CosttypesettingsAction
): CosttypesettingsState {
  switch (action.type) {
    case CosttypesettingsActionTypes.CosttypesettingsLoaded: {
      state = {
        ...state,
        // list: action.payload,
        content: action.payload,
        loaded: true
      };
      break;
    }

    case CosttypesettingsActionTypes.CosttypeSettingsEdit: {
      const targetCostTypeIndex = state.list.findIndex(x => x.id === action.payload.id);
      const costType = state.list[targetCostTypeIndex];
      const updatedCostType = {
        ...costType,
        ...action.payload
      };

      const costTypeList = [...state.list];
      costTypeList[targetCostTypeIndex] = updatedCostType;

      state = {
        ...state,
        list: costTypeList,
        loaded: true
      };
      break;
    }

  }
  return state;
}
