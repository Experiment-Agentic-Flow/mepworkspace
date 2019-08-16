import { CosttypesAction, CosttypesActionTypes } from './costtypes.actions';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { CostTypeDto } from '../../../../../../apps/twineui/src/app/dto/costtype';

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
  selectedId?: string | number; // which Costtypes record has been selected
  loaded: boolean; // has the Costtypes list been loaded
  error?: any; // last none error (if any)
  created?: CostTypeDto;
  createdId?: string | number;
}

export interface CosttypesPartialState {
  readonly [COSTTYPES_FEATURE_KEY]: CosttypesState;
}

export const initialCostTypeState: CosttypesState = {
  list: [],
  loaded: false
};

export function costtypesReducer(
  state: CosttypesState = initialCostTypeState,
  action: CosttypesAction
): CosttypesState {
  switch (action.type) {
    case CosttypesActionTypes.CosttypesLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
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
        loaded: true
      };
      break;
    }

    case CosttypesActionTypes.CostTypeCreated: {
      state = {
        ...state,
        list: [...state.list, action.payload],
        createdId: action.payload.id,
        created: action.payload,
        selectedId: action.payload.id
      };
      break;
    }

    case CosttypesActionTypes.CostTypeDeleted: {
      var index = state.list.findIndex(ct => ct.id === action.id);
      var oldCostTypeState = [...state.list];
      if (index >= 0) {
        oldCostTypeState.splice(index, 1);
      }

      state = {
        ...state,
        list: oldCostTypeState,
        selectedId: null
      };
      break;
    }
    case CosttypesActionTypes.CostTypeDuplicated: {
      state = {
        ...state,
        list: [...state.list, action.payload],
      };
      break;
    }
  }
  return state;
}
