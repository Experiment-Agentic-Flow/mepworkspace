import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ESTIMATES_FEATURE_KEY, EcuiEstimatesState } from './estimates.reducer';

// Lookup the 'Estimates' feature state managed by NgRx
const getEstimatesState = createFeatureSelector<EcuiEstimatesState>(ESTIMATES_FEATURE_KEY);

const getLoaded = createSelector(
  getEstimatesState,
  (state: EcuiEstimatesState) => state.loaded
);
const getError = createSelector(
  getEstimatesState,
  (state: EcuiEstimatesState) => state.error
);

const getAllEstimates = createSelector(
  getEstimatesState,
  getLoaded,
  (state: EcuiEstimatesState, isLoaded) => {
    return isLoaded ? state.list : [];
  }
);

const getSelectedEstimate = createSelector(
  getEstimatesState,
  (state: EcuiEstimatesState) => state.selectedEstimate
)

const getDeletedEstimateId = createSelector(
  getEstimatesState,
  (state: EcuiEstimatesState) => state.deletedEstimateId
)

const getCreatedEstimateId = createSelector(
  getEstimatesState,
  (state: EcuiEstimatesState) => state.createdEstimateId
)

const getUpdated = createSelector(
  getEstimatesState,
  (state: EcuiEstimatesState) => state.updated
)

const getSelectedId = createSelector(getEstimatesState, (state: EcuiEstimatesState) => state.selectedId);

export const estimatesQuery = {
  getLoaded,
  getError,
  getAllEstimates,
  getSelectedEstimate,
  getDeletedEstimateId,
  getCreatedEstimateId,
  getUpdated,
  getSelectedId,
};
