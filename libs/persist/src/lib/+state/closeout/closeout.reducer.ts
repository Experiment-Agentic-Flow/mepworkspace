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
  list: Entity[]; // list of Closeout; analogous to a sql normalized table
  selectedLaborTotalId?: string | number; // which Closeout record has been selected
  laborTotalsLoaded: boolean; // has the Closeout list been loaded
  error?: any; // last none error (if any)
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
  list: [],
  laborTotalsLoaded: false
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
  }
  return state;
}
