import { CosttypesAction, CosttypesActionTypes } from './costtypes.actions';

export const COSTTYPES_FEATURE_KEY = 'costtypes';

/**
 * Interface for the 'Costtypes' data used in
 *  - CosttypesState, and
 *  - costtypesReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface CostType {}

export interface CosttypesState {
  list: CostType[]; // list of Costtypes; analogous to a sql normalized table
  selectedId?: string | number; // which Costtypes record has been selected
  loaded: boolean; // has the Costtypes list been loaded
  error?: any; // last none error (if any)
}

export interface CosttypesPartialState {
  readonly [COSTTYPES_FEATURE_KEY]: CosttypesState;
}

export const initialCostTypeState: CosttypesState = {
  list: [],
  loaded: false
};

export function costtypesReducer(state: CosttypesState = initialCostTypeState, action: CosttypesAction): CosttypesState {
  switch (action.type) {
    case CosttypesActionTypes.CosttypesLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }
  }
  return state;
}
