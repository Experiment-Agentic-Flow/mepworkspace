import { UnitsAction, UnitsActionTypes } from './units.actions';
import { UnitDto } from 'libs/twine-persist/src/lib/units/models/dto/unit-dto';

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
  error?: { id: string, message: string, type: string }; // last none error (if any)
  created?: UnitDto;
  createdId?: string | number;
  updated?: UnitDto;
  deletedUnitId?: string;
  restoredUnitId?: string;
}

export interface UnitsPartialState {
  readonly [UNITS_FEATURE_KEY]: UnitsState;
}

export const initialStateUnits: UnitsState = {
  list: [],
  loaded: false,
  error: undefined,
  created: undefined,
  createdId: undefined,
  updated: undefined,
  deletedUnitId: undefined,
  restoredUnitId: undefined
};

export function unitsReducer(state: UnitsState = initialStateUnits, action: UnitsAction): UnitsState {
  switch (action.type) {
    case UnitsActionTypes.UnitsLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true,
        updated: null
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
        updated: action.payload
      };
      break;
    }

    case UnitsActionTypes.UnitDeleted: {
      const targetUnitsIndex = state.list.findIndex(x => x.id === action.payload);
      const unit = state.list[targetUnitsIndex];

      const updatedUnit = {
        ...unit,
        isDeleted: true
      };

      const unitsList = [...state.list];
      unitsList[targetUnitsIndex] = updatedUnit;
      state = {
        ...state,
        list: unitsList,
        deletedUnitId: action.payload
      };
      break;
    }

    case UnitsActionTypes.UnitCreated: {
      state = {
        ...state,
        list: [...state.list, action.payload],
        createdId: action.payload.id,
        created: action.payload,
      };
      break;
    }

    case UnitsActionTypes.UnitRestored: {
      const targetUnitsIndex = state.list.findIndex(x => x.id === action.payload.id);
      const unit = state.list[targetUnitsIndex];

      const updatedUnit = {
        ...unit,
        ...action.payload,
        isDeleted: false
      };

      const unitsList = [...state.list];
      unitsList[targetUnitsIndex] = updatedUnit;

      state = {
        ...state,
        list: unitsList,
        restoredUnitId: action.payload.id
      };
      break;
    }

    case UnitsActionTypes.UnitsError: {
      state = {
        ...state,
        error: action.payload
      }
      break;
    }

    case UnitsActionTypes.ClearUnits: {
      state = {
        ...initialStateUnits
      }
      break;
    }

    case UnitsActionTypes.ClearUnitsError: {
      state = {
        ...state,
        error: undefined
      }
      break;
    }

    case UnitsActionTypes.ClearDeletedUnit: {
      state = {
        ...state,
        deletedUnitId: undefined
      }
      break;
    }

    case UnitsActionTypes.ClearCreatedUnit: {
      state = {
        ...state,
        created: undefined,
        createdId: undefined
      };
      break;
    }

    case UnitsActionTypes.ClearCreatedUnit: {
      state = {
        ...state,
        updated: undefined
      };
      break;
    }

    case UnitsActionTypes.ClearRestoredUnit: {
      state = {
        ...state,
        restoredUnitId: undefined
      }
      break;
    }
  }
  return state;
}
