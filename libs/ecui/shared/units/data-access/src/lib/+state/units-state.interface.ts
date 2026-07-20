import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';
import { UnitDto } from '../models/dto/unit-dto';

export const UNITS_FEATURE_KEY = 'units';

/**
 * Interface for the 'Units' data used in
 *  - UnitsState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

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
  restoredUnitId: undefined,
};
