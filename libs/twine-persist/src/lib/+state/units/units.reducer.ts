import { UnitsAction, UnitsActionTypes } from './units.actions';

export const UNITS_FEATURE_KEY = 'units';

/**
 * Interface for the 'Units' data used in
 *  - UnitsState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Entity {}

export interface UnitsState {
  list: Entity[]; // list of Units; analogous to a sql normalized table
  selectedId?: string | number; // which Units record has been selected
  loaded: boolean; // has the Units list been loaded
  error?: any; // last none error (if any)
}

export interface UnitsPartialState {
  readonly [UNITS_FEATURE_KEY]: UnitsState;
}

export const initialStateUnits: UnitsState = {
  list: [],
  loaded: false
};

export function unitsReducer(state: UnitsState = initialStateUnits, action: UnitsAction): UnitsState {
  switch (action.type) {
    case UnitsActionTypes.UnitsLoaded: {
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
