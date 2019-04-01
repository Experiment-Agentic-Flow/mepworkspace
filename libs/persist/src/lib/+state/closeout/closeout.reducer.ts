import { CloseoutAction, CloseoutActionTypes } from './closeout.actions';
import { LaborTotals, LaborTotal } from './models/laborTotals';
import { EquipmentPayloadModel } from './models/equipment';
import { GeneralExpensePayloadModel } from './models/generalExpense';
import { SubContractors } from './models/subContractors';
import { FinalPricing } from './models/finalPricing';

export const CLOSEOUT_FEATURE_KEY = 'closeout';
export type UpdatablePropertyNamesEquipment = 'equipment' |  'quantity' | 'rentalLength' | 'rateType' | 'rentalRate'  | 'tax' | 'overhead' | 'markup'
export type UpdatablePropertyNamesGeneralExpense = 'generalExpense' |  'quantity' | 'cost' | 'tax' | 'overhead' | 'markup'
export interface CloseoutState {
  laborTotals: LaborTotals;
  equipment: EquipmentPayloadModel;
  generalExpense: GeneralExpensePayloadModel;
  subContractors: SubContractors[];
  finalPricing: FinalPricing;
  selectedLaborTotalId?: string | number;
  laborTotalsLoaded: boolean;
  equipmentLoaded: boolean;
  generalExpenseLoaded: boolean;
  subContractorsLoaded: boolean;
  finalPricingLoaded: boolean;
  error?: any; // last error (if any)
}

export interface CloseoutPartialState {
  readonly [CLOSEOUT_FEATURE_KEY]: CloseoutState;
}

export const initialCloseoutState: CloseoutState = {
  laborTotals: null,
  equipment: null,
  generalExpense: null,
  subContractors: [],
  finalPricing: null,
  laborTotalsLoaded: false,
  equipmentLoaded: false,
  generalExpenseLoaded: false,
  subContractorsLoaded: false,
  finalPricingLoaded: false
};

export function closeoutReducer(state: CloseoutState = initialCloseoutState, action: CloseoutAction): CloseoutState {
  switch (action.type) {
    case CloseoutActionTypes.AllLaborTotalsLoaded: {
      state = {
        ...state,
        laborTotals: action.payload,
        laborTotalsLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.EquipmentLoaded: {
      state = {
        ...state,
        equipment: action.payload,
        equipmentLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.CreateEquipmentPayloadModelSaved: {
      state = {
        ...state,
        equipment: action.payload,
        equipmentLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.GeneralExpenseLoaded: {
      state = {
        ...state,
        generalExpense: action.payload,
        generalExpenseLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.CreateGeneralExpensePayloadModelSaved: {
      state = {
        ...state,
        generalExpense: action.payload,
        generalExpenseLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.SubContractorsLoaded: {
      state = {
        ...state,
        subContractors: action.payload,
        subContractorsLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.FinalPricingLoaded: {
      state = {
        ...state,
        finalPricing: action.payload,
        finalPricingLoaded: true
      };
      break;
    }
  }
  return state;
}
