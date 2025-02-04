import { CostTypeDto } from '../models/dto/costtype';
import { CosttypesAction, CosttypesActionTypes } from './costtypes.actions';
// tslint:disable-next-line: nx-enforce-module-boundaries

export const COSTTYPES_FEATURE_KEY = 'costtypes';

/**
 * Interface for the 'Costtypes' data used in
 *  - CosttypesState, and
 *  - costtypesReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
/*
export interface CostType {
  id: string;
  name: string;
  lastModified: Date;
  isNewCostCategory: boolean;
  code: string;
  order: number;
  quantityAdjustmentMethod: number;
  costAdjustmentMethod: number;
  displayNameCode: string;
  displayNameConversion: string;
  displayNameConversionAdjusted: string;
  displayNameQuantity: string;
  displayNameQuantityAdjustment: string;
  displayNameQuantityAdjustmentMethod: string;
  displayNameQuantityAdjusted: string;
  displayNameUnit: string;
  displayNameRate: string;
  displayNameCostAdjustment: string;
  displayNameCostAdjustmentMethod: string;
  displayNameRateAdjusted: string;
  displayNameUnitCost: string;
  displayNameUnitCostAdjusted: string;
  displayNameTotal: string;
  displayNameTotalAdjusted: string;
  displayNameGrossUnitCost: string;
  displayNameGrossTotal: string;
}
*/
export interface CosttypesState {
  list: CostTypeDto[]; // list of Costtypes; analogous to a sql normalized table
  loaded: boolean; // has the Costtypes list been loaded
  error?: any; // last none error (if any)
  loadError?: any;
  created?: CostTypeDto;
  createdId?: string | number;
  updated?: CostTypeDto;
  updatedError?: { costType: CostTypeDto, error: string };
  duplicatedId?: string;
  duplicated? : CostTypeDto;
  restoredCostType? : CostTypeDto;
  restoredCostTypeId?: string;
  deletedCostTypeId?: string;
}

export interface CosttypesPartialState {
  readonly [COSTTYPES_FEATURE_KEY]: CosttypesState;
}

export const initialCostTypeState: CosttypesState = {
  list: [],
  loaded: false,
  restoredCostType: undefined,
  restoredCostTypeId: undefined,
  deletedCostTypeId: undefined,
  duplicatedId: undefined,
  duplicated: undefined,
  createdId: undefined,
  created: undefined,
  updated: undefined,
  updatedError: undefined,
  loadError: undefined,
};

export function costtypesReducer(
  state: CosttypesState = initialCostTypeState,
  action: CosttypesAction
): CosttypesState {
  switch (action.type) {
    case CosttypesActionTypes.LoadCosttypes: {
      state = {
        ...state,
        loaded: false,
        updatedError: undefined,
        error: undefined,
        loadError: undefined
      };
      break;
    }

    case CosttypesActionTypes.CosttypesLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true,
        updated: undefined
      };
      break;
    }
    
    case CosttypesActionTypes.CosttypesLoadError: {
      state = {
        ...state,
        loadError: action.payload,
      };
      break;
    }

    case CosttypesActionTypes.CostTypeEdited: {
      const targetCostTypeIndex = state.list.findIndex(x => x.id === action.payload.id);
      const costType = state.list[targetCostTypeIndex];
      // Merge updated w/ existing
      const updatedCostType = {
        ...costType,
        ...action.payload
      };

      const costTypeList = [...state.list];
      costTypeList[targetCostTypeIndex] = updatedCostType;

      state = {
        ...state,
        list: costTypeList,
        loaded: true,
        updated: action.payload
      };
      break;
    }

    case CosttypesActionTypes.CostTypeEditError: {
      state = {
        ...state,
        updatedError: { costType: state.list.find(l => l.id === action.payload.id), error: action.payload.error.error }
      };
      break;
    }

    case CosttypesActionTypes.CosttypesLoadError: {
      state = {
        ...state,
        loadError: { error: action.payload.error.error }
      };
      break;
    }

    case CosttypesActionTypes.CostTypeCreated: {
      state = {
        ...state,
        list: [...state.list, action.payload],
        createdId: action.payload.id,
        created: action.payload
      };
      break;
    }

    case CosttypesActionTypes.CostTypeDeleted: {
      const index = state.list.findIndex(ct => ct.id === action.payload);
      const costType = state.list[index];

      const updatedCostType = {
        ...costType,
        isDeleted: true,
      };

      const costTypesList = [...state.list];
      costTypesList[index] = updatedCostType;
      state = {
        ...state,
        list: costTypesList,
        deletedCostTypeId: action.payload
      };
      break;

    }
    case CosttypesActionTypes.CostTypeHardDeleted: {
      const index = state.list.findIndex(ct => ct.id === action.id);
      const oldCostTypestate = [...state.list];
      if (index >= 0) {
        oldCostTypestate.splice(index, 1);
      }
      state = {
        ...state,
        list: oldCostTypestate
      };
      break;
    }
    case CosttypesActionTypes.CostTypeRestored: {
      const index = state.list.findIndex(ct => ct.id === action.payload.id);
      const costType = state.list[index];

      const updatedCostType = {
        ...costType,
        ...action.payload,
        isDeleted: false
      };

      const costTypesList = [...state.list];
      costTypesList[index] = updatedCostType;

      state = {
        ...state,
        list: costTypesList,
        restoredCostTypeId: action.payload.id,
        restoredCostType: action.payload
      };
      break;
    }
    case CosttypesActionTypes.CostTypeDuplicated: {
      state = {
        ...state,
        list: [...state.list, action.payload],
        duplicatedId: action.payload.id,
        duplicated: action.payload
      };
      break;
    }
    case CosttypesActionTypes.ClearCostTypeEditError: {
      state = {
        ...state,
        updatedError: undefined
      };
      break;
    }

    case CosttypesActionTypes.ClearCostTypeLoadError: {
      state = {
        ...state,
        loadError: undefined
      };
      break;
    }

    case CosttypesActionTypes.ClearRestoredCostType: {
      state = {
        ...state,
        restoredCostTypeId: undefined,
        restoredCostType: undefined
      }
      break;
    }

    case CosttypesActionTypes.ClearDeletedCostType: {
      state = {
        ...state,
        deletedCostTypeId: undefined
      }
      break;
    }

    case CosttypesActionTypes.ClearCreatedCostType: {
      state = {
        ...state,
        created: undefined,
        createdId: undefined

      };
      break;
    }

    case CosttypesActionTypes.ClearCostType: {
      state = {
        ...initialCostTypeState
      }
      break;
    }

    case CosttypesActionTypes.ClearDuplicatedCostType: {
      state = {
        ...state,
        duplicatedId: undefined,
        duplicated: undefined
      }
      break;
    }
    
    case CosttypesActionTypes.ClearUpdatedCostType: {
      state = {
        ...state,
        updated: undefined
      };
      break;
    }
  }
  return state;
}
