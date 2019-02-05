import { CloseoutAction, CloseoutActionTypes } from './closeout.actions';
import { LaborTotals, LaborTotal } from './models/laborTotals';
import { Equipment } from './models/equipment';
import { GeneralExpense } from './models/generalExpense';
import { SubContractors } from './models/subContractors';
import { FinalPricing } from './models/finalPricing';

export const CLOSEOUT_FEATURE_KEY = 'closeout';

/**
 * Interface for the 'Closeout' data used in
 *  - CloseoutState, and
 *  - closeoutReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Entity {}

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

export const initialState: CloseoutState = {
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

export function closeoutReducer(state: CloseoutState = initialState, action: CloseoutAction): CloseoutState {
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
  }
  return state;
}
