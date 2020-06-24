import { UnitsAction, UnitsActionTypes } from './units.actions';
import { UnitDto } from '../../units/models/dto/unit-dto';
import { UnitSystemDto } from '../../units/models/dto/unitsystem';
import { UnitTypeDto } from '../../units/models/dto/unittype';
import { UnitOfMeasureAndMetadata } from '../../units/models/dto/unitOfMeasureAndMetadata';

export const UNITS_FEATURE_KEY = 'units';

/**
 * Interface for the 'Units' data used in
 *  - UnitsState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */

export interface UnitsState {
  // unitsList: UnitDto[]; // list of Units; analogous to a sql normalized table
  // unitsLoaded: boolean; // has the Units list been loaded
  // unitsError?: { id: string; message: string; type: string }; // last none error (if any)
  unitOfMeasureAndMetadata: UnitOfMeasureAndMetadata;
  unitOfMeasureAndMetadataLoaded: boolean;
  unitOfMeasureAndMetadataError?: { id: string; message: string; type: string };
  created?: UnitDto;
  createdId?: string | number;
  updated?: UnitDto;
  deletedUnitId?: string;
  restoredUnitId?: string;

  unitSystemsList: UnitSystemDto[]; // list of UnitSystems; analogous to a sql normalized table
  unitSystemsLoaded: boolean; // has the UnitSystems list been loaded
  unitSystemsError?: any; // last none error (if any)

  unitTypesList: UnitTypeDto[]; // list of UnitTypes; analogous to a sql normalized table
  unitTypesLoaded: boolean; // has the UnitTypes list been loaded
  unitTypesError?: any; // last none error (if any)
}

export interface UnitsPartialState {
  readonly [UNITS_FEATURE_KEY]: UnitsState;
}

export const initialStateUnits: UnitsState = {
  // unitsList: [],
  // unitsLoaded: false,
  // unitsError: undefined,
  unitOfMeasureAndMetadata: undefined,
  unitOfMeasureAndMetadataLoaded: false,
  unitOfMeasureAndMetadataError: undefined,
  created: undefined,
  createdId: undefined,
  updated: undefined,
  deletedUnitId: undefined,
  restoredUnitId: undefined,
  unitSystemsList: [],
  unitSystemsLoaded: false,
  unitSystemsError: undefined,
  unitTypesList: [],
  unitTypesLoaded: false,
  unitTypesError: undefined
};

export function unitsReducer(state: UnitsState = initialStateUnits, action: UnitsAction): UnitsState {
  switch (action.type) {
    // case UnitsActionTypes.UnitsLoaded: {
    //   state = {
    //     ...state,
    //     unitsList: action.payload,
    //     unitsLoaded: true,
    //     updated: null
    //   };
    //   break;
    // }

    case UnitsActionTypes.UnitOfMeasureAndMetadataLoaded: {
      state = {
        ...state,
        unitOfMeasureAndMetadata: action.payload,
        unitOfMeasureAndMetadataLoaded: true,
        updated: null
      };
      break;
    }

    case UnitsActionTypes.UnitEdited: {
      const targetUnitsIndex = state.unitOfMeasureAndMetadata.uom.findIndex(x => x.id === action.payload.id);
      const unit = state.unitOfMeasureAndMetadata.uom[targetUnitsIndex];

      const updatedUnit = {
        ...unit,
        ...action.payload
      };

      const unitsList = [...state.unitOfMeasureAndMetadata.uom];
      unitsList[targetUnitsIndex] = updatedUnit;

      state = {
        ...state,
        unitOfMeasureAndMetadata: {
          ...state.unitOfMeasureAndMetadata,
          uom: unitsList
        },
        updated: action.payload
      };
      break;
    }

    case UnitsActionTypes.UnitDeleted: {
      const targetUnitsIndex = state.unitOfMeasureAndMetadata.uom.findIndex(x => x.id === action.payload);
      const unit = state.unitOfMeasureAndMetadata.uom[targetUnitsIndex];

      const updatedUnit = {
        ...unit,
        isDeleted: true
      };

      const unitsList = [...state.unitOfMeasureAndMetadata.uom];
      unitsList[targetUnitsIndex] = updatedUnit;

      state = {
        ...state,
        unitOfMeasureAndMetadata: {
          ...state.unitOfMeasureAndMetadata,
          uom: unitsList
        },
        deletedUnitId: action.payload
      };
      break;
    }

    case UnitsActionTypes.UnitCreated: {
      state = {
        ...state,
        unitOfMeasureAndMetadata: {
          ...state.unitOfMeasureAndMetadata,
          uom: [...state.unitOfMeasureAndMetadata.uom, action.payload]
        },
        createdId: action.payload.id,
        created: action.payload
      };
      break;
    }

    case UnitsActionTypes.UnitRestored: {
      const targetUnitsIndex = state.unitOfMeasureAndMetadata.uom.findIndex(x => x.id === action.payload.id);
      const unit = state.unitOfMeasureAndMetadata.uom[targetUnitsIndex];

      const updatedUnit = {
        ...unit,
        ...action.payload,
        isDeleted: false
      };

      const unitsList = [...state.unitOfMeasureAndMetadata.uom];
      unitsList[targetUnitsIndex] = updatedUnit;

      state = {
        ...state,
        unitOfMeasureAndMetadata: {
          ...state.unitOfMeasureAndMetadata,
          uom: unitsList
        },
        restoredUnitId: action.payload.id
      };
      break;
    }

    // case UnitsActionTypes.UnitsError: {
    //   state = {
    //     ...state,
    //     unitsError: action.payload
    //   };
    //   break;
    // }

    case UnitsActionTypes.UnitOfMeasureAndMetadataError: {
      state = {
        ...state,
        unitOfMeasureAndMetadataError: action.payload
      };
      break;
    }

    case UnitsActionTypes.ClearUnits: {
      state = {
        ...initialStateUnits
      };
      break;
    }

    case UnitsActionTypes.ClearUnitsError: {
      state = {
        ...state,
        unitOfMeasureAndMetadataError: undefined
      };
      break;
    }

    case UnitsActionTypes.ClearDeletedUnit: {
      state = {
        ...state,
        deletedUnitId: undefined
      };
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
      };
      break;
    }

    // case UnitsActionTypes.UnitSystemsLoaded: {
    //   state = {
    //     ...state,
    //     unitSystemsList: action.payload,
    //     unitSystemsLoaded: true
    //   };
    //   break;
    // }

    case UnitsActionTypes.ClearUnitSystems: {
      state = initialStateUnits;
      break;
    }

    // case UnitsActionTypes.UnitTypesLoaded: {
    //   state = {
    //     ...state,
    //     unitTypesList: action.payload,
    //     unitTypesLoaded: true
    //   };
    //   break;
    // }

    case UnitsActionTypes.ClearUnitTypes: {
      state = initialStateUnits;
      break;
    }
  }
  return state;
}
