import { createFeatureSelector, createSelector, State } from '@ngrx/store';
import { UNITS_FEATURE_KEY, UnitsState } from './units.reducer';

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

// const getUnitsLoaded = createSelector(
//   getUnitsState,
//   (state: UnitsState) => state.unitsLoaded
// );
// const getUnitsError = createSelector(
//   getUnitsState,
//   (state: UnitsState) => state.unitsError
// );
// const getAllUnits = createSelector(
//   getUnitsState,
//   getUnitsLoaded,
//   (state: UnitsState, isLoaded) => {
//     return isLoaded ? state.unitsList : [];
//   }
// );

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

const getUnitSystemsLoaded = createSelector(
  getUnitsState,
  (state: UnitsState) => state.unitSystemsLoaded
);
const getUnitSystemsError = createSelector(
  getUnitsState,
  (state: UnitsState) => state.unitSystemsError
);

const getAllUnitSystems = createSelector(
  getUnitsState,
  getUnitSystemsLoaded,
  (state: UnitsState, isLoaded) => {
    return isLoaded ? state.unitSystemsList : [];
  }
);

const getUnitTypesLoaded = createSelector(
  getUnitsState,
  (state: UnitsState) => state.unitTypesLoaded
);
const getUnitTypesError = createSelector(
  getUnitsState,
  (state: UnitsState) => state.unitTypesError
);

const getAllUnitTypes = createSelector(
  getUnitsState,
  getUnitTypesLoaded,
  (state: UnitsState, isLoaded) => {
    return isLoaded ? state.unitTypesList : [];
  }
);

export const unitsQuery = {
  // getUnitsLoaded,
  // getUnitsError,
  // getAllUnits,
  getDeletedUnit,
  getRestoredUnit,
  getCreatedId,
  getCreated,
  getUpdated,
  getUnitSystemsLoaded,
  getUnitSystemsError,
  getAllUnitSystems,
  getUnitTypesLoaded,
  getUnitTypesError,
  getAllUnitTypes,
  getUnitOfMeasureAndMetadataLoaded,
  getUnitOfMeasureAndMetadataError,
  getAllUnitOfMeasureAndMetadata
};
