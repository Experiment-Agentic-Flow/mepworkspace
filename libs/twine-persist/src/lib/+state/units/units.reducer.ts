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
  OppositeUnitSystemUnitsList: UnitDto[]; // list of Opposite Unit System Units List; analogous to a sql normalized table
  selectedId?: string | number; // which Units record has been selected
  loaded: boolean; // has the Units list been loaded
  error?: any; // last none error (if any)
  created?: UnitDto;
  createdId?: string | number;
}

export interface UnitsPartialState {
  readonly [UNITS_FEATURE_KEY]: UnitsState;
}

export const initialStateUnits: UnitsState = {
  list: [],
  OppositeUnitSystemUnitsList: [],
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

    case UnitsActionTypes.OppositeUnitSystemUnitsLoaded: {
      state = {
        ...state,
        OppositeUnitSystemUnitsList: action.payload,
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

    case UnitsActionTypes.UnitCreated: {
      state = {
        ...state,
        list: [...state.list, action.payload],
        createdId: action.payload.id,
        created: action.payload,
        selectedId: action.payload.id
      };
      break;
    }
  }
  return state;
}
