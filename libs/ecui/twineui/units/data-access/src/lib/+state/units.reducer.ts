import { UnitsAction, UnitsActionTypes } from './units.actions';
import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';
import { UnitDto } from '@hcworkspace/ecui/shared/units/data-access';

export const UNITS_FEATURE_KEY = 'units';

/**
 * Interface for the 'Units' data used in
 *  - UnitsState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */

export interface UnitsState {
  unitOfMeasureAndMetadata: UnitOfMeasureAndMetadata;
  unitOfMeasureAndMetadataLoaded: boolean;
  unitOfMeasureAndMetadataError?: { id: string; message: string; type: string };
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
  unitOfMeasureAndMetadata: undefined,
  unitOfMeasureAndMetadataLoaded: false,
  unitOfMeasureAndMetadataError: undefined,
  created: undefined,
  createdId: undefined,
  updated: undefined,
  deletedUnitId: undefined,
  restoredUnitId: undefined
};

export function unitsReducer(state: UnitsState = initialStateUnits, action: UnitsAction): UnitsState {
  switch (action.type) {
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
  }
  return state;
}
