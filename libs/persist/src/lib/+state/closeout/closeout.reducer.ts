import { CloseoutAction, CloseoutActionTypes } from './closeout.actions';
import { LaborTotals, LaborTotal } from './models/laborTotals';
import { Equipment } from './models/equipment';
import { GeneralExpense } from './models/generalExpense';
import { SubContractors } from './models/subContractors';
import { FinalPricing } from './models/finalPricing';

export const CLOSEOUT_FEATURE_KEY = 'closeout';

export interface CloseoutState {
  laborTotals: LaborTotals;
  equipment: Equipment[];
  generalExpenses: GeneralExpense[];
  subContractors: SubContractors[];
  finalPricing: FinalPricing;
  selectedLaborTotalId?: string | number;
  laborTotalsLoaded: boolean;
  equipmentLoaded: boolean;
  generalExpensesLoaded: boolean;
  subContractorsLoaded: boolean;
  finalPricingLoaded: boolean;
  error?: any; // last error (if any)
}

export interface CloseoutPartialState {
  readonly [CLOSEOUT_FEATURE_KEY]: CloseoutState;
}

export const initialCloseoutState: CloseoutState = {
  laborTotals: null,
  equipment: [],
  generalExpenses: [],
  subContractors: [],
  finalPricing: null,
  laborTotalsLoaded: false,
  equipmentLoaded: false,
  generalExpensesLoaded: false,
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
    case CloseoutActionTypes.GeneralExpensesLoaded: {
      state = {
        ...state,
        generalExpenses: action.payload,
        generalExpensesLoaded: true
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
