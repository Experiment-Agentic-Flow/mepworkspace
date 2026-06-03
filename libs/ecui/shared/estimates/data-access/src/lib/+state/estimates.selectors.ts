import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ESTIMATES_FEATURE_KEY, EstimatesState } from './estimates-state.interface';

// Lookup the 'Estimates' feature state managed by NgRx
const getEstimatesState = createFeatureSelector<EstimatesState>(ESTIMATES_FEATURE_KEY);

const getLoaded = createSelector(
  getEstimatesState,
  (state: EstimatesState) => state.loaded
);
const getError = createSelector(
  getEstimatesState,
  (state: EstimatesState) => state.error
);

const getAllEstimates = createSelector(
  getEstimatesState,
  getLoaded,
  (state: EstimatesState, isLoaded) => {
    return isLoaded ? state.estimateList : [];
  }
);

const getSelectedEstimate = createSelector(
  getEstimatesState,
  (state: EstimatesState) => state.selectedEstimate
)

const getDeletedEstimateId = createSelector(
  getEstimatesState,
  (state: EstimatesState) => state.deletedEstimateId
)

const getCreatedEstimateId = createSelector(
  getEstimatesState,
  (state: EstimatesState) => state.createdEstimateId
)

const getUpdated = createSelector(
  getEstimatesState,
  (state: EstimatesState) => state.updated
)

const getSelectedId = createSelector(getEstimatesState, (state: EstimatesState) => state.selectedId);

const getSelectedEstimateMeasurementSystem = createSelector(getAllEstimates, getSelectedId, (estimates, id) => {
  const target = estimates.find((pkp) => pkp['id'] === id);
  return target ? target.measurementSystem : undefined;
});

const getCanvasTabOpening = createSelector(
  getEstimatesState,
  (state: EstimatesState) => state.isCanvasTabOpening);

export const estimatesQuery = {
  getLoaded,
  getError,
  getAllEstimates,
  getSelectedEstimate,
  getDeletedEstimateId,
  getCreatedEstimateId,
  getUpdated,
  getSelectedId,
  getSelectedEstimateMeasurementSystem,
  getCanvasTabOpening,
};
