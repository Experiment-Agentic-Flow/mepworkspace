import { UnitsystemsAction, UnitsystemsActionTypes } from './unitsystems.actions';
import { UnitSystemDto } from 'libs/twine-persist/src/lib/units/models/dto/unitsystem';

export const UNITSYSTEMS_FEATURE_KEY = 'unitsystems';

/**
 * Interface for the 'Unitsystems' data used in
 *  - UnitsystemsState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

export interface UnitsystemsState {
  systemList: UnitSystemDto[]; // list of Unitsystems; analogous to a sql normalized table
  selectedId?: string | number; // which Unitsystems record has been selected
  loaded: boolean; // has the Unitsystems list been loaded
  error?: any; // last none error (if any)
}

export interface UnitsystemsPartialState {
  readonly [UNITSYSTEMS_FEATURE_KEY]: UnitsystemsState;
}

export const initialStateUnitSystems: UnitsystemsState = {
  systemList: [],
  loaded: false
};

export function unitSystemReducer(state: UnitsystemsState = initialStateUnitSystems, action: UnitsystemsAction): UnitsystemsState {
  switch (action.type) {
    case UnitsystemsActionTypes.UnitsystemsLoaded: {
      state = {
        ...state,
        systemList: action.payload,
        loaded: true
      };
      break;
    }

    case UnitsystemsActionTypes.ClearUnitSystems: {
      state = initialStateUnitSystems;
      break;
    }
  }
  return state;
}
