import { createFeatureSelector, createSelector, State } from '@ngrx/store';
import { UNITS_FEATURE_KEY, UnitsState } from './units-state.interface';

// Lookup the 'Units' feature state managed by NgRx
const getUnitsState = createFeatureSelector<UnitsState>(UNITS_FEATURE_KEY);
const getCreatedId = createSelector(
  getUnitsState,
  (state: UnitsState) => state.createdId
);
const getCreated = createSelector(
  getUnitsState,
  (state: UnitsState) => state.created
);
const getUpdated = createSelector(
  getUnitsState,
  (state: UnitsState) => state.updated
);

const getUnitOfMeasureAndMetadataLoaded = createSelector(
  getUnitsState,
  (state: UnitsState) => state.unitOfMeasureAndMetadataLoaded
);
const getUnitOfMeasureAndMetadataError = createSelector(
  getUnitsState,
  (state: UnitsState) => state.unitOfMeasureAndMetadataError
);
const getAllUnitOfMeasureAndMetadata = createSelector(
  getUnitsState,
  getUnitOfMeasureAndMetadataLoaded,
  (state: UnitsState, isLoaded) => {
    return isLoaded ? state.unitOfMeasureAndMetadata : undefined;
  }
);

const getDeletedUnit = createSelector(
  getUnitsState,
  (state: UnitsState) => {
    return state.deletedUnitId;
  }
);
const getRestoredUnit = createSelector(
  getUnitsState,
  (state: UnitsState) => {
    return state.restoredUnitId;
  }
);

export const unitsQuery = {
  getUnitOfMeasureAndMetadataLoaded,
  getUnitOfMeasureAndMetadataError,
  getAllUnitOfMeasureAndMetadata,
  getDeletedUnit,
  getRestoredUnit,
  getCreatedId,
  getCreated,
  getUpdated
};
