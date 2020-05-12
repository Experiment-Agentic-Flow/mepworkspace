import { UnittypesAction, UnittypesActionTypes } from './unittypes.actions';
import { UnitTypeDto } from 'libs/twine-persist/src/lib/units/models/dto/unittype';

export const UNITTYPES_FEATURE_KEY = 'unittypes';

/**
 * Interface for the 'Unittypes' data used in
 *  - UnittypesState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

export interface UnittypesState {
  typeList: UnitTypeDto[]; // list of Unittypes; analogous to a sql normalized table
  loaded: boolean; // has the Unittypes list been loaded
  error?: any; // last none error (if any)
}

export interface UnittypesPartialState {
  readonly [UNITTYPES_FEATURE_KEY]: UnittypesState;
}

export const initialStateUnitType: UnittypesState = {
  typeList: [],
  loaded: false
};

export function unitTypeReducer(state: UnittypesState = initialStateUnitType, action: UnittypesAction): UnittypesState {
  switch (action.type) {
    case UnittypesActionTypes.UnittypesLoaded: {
      state = {
        ...state,
        typeList: action.payload,
        loaded: true
      };
      break;
    }

    case UnittypesActionTypes.ClearUnitTypes: {
      state = initialStateUnitType;
      break;
    }
  }
  return state;
}
