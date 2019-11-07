import { UnitsAction, UnitsActionTypes } from './units.actions';
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';

export const UNITS_FEATURE_KEY = 'units';

/**
 * Interface for the 'Units' data used in
 *  - UnitsState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */

export interface UnitsState {
  list: UnitDto[]; // list of Units; analogous to a sql normalized table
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

    case UnitsActionTypes.UnitEdited: {
      const targetUnitsIndex = state.list.findIndex(x => x.id === action.payload.id);
      const unit = state.list[targetUnitsIndex];

      const updatedUnit = {
        ...unit,
        ...action.payload
      };

      const unitsList = [...state.list];
      unitsList[targetUnitsIndex] = updatedUnit;

      state = {
        ...state,
        list: unitsList,
        loaded: true
      };
      break;
    }

    case UnitsActionTypes.UnitDeleted: {
      state = {
        ...state,
        list: state.list.filter(unit => unit.id !== action.payload)
      };
      break;
    }

    case UnitsActionTypes.UnitCreated: {
      state = {
        ...state,
        list: [...state.list, action.payload]
      };
      break;
    }

    case UnitsActionTypes.UnitRestored: {
      var index = state.list.findIndex(ct => ct.id === action.payload.id);
      if (index >= 0) {
        state.list[index].isDeleted = undefined;
      }
      break;
    }
  }
  return state;
}
