import { createFeatureSelector, createSelector } from '@ngrx/store';
import { EstimatesState } from './estimates.reducer';
import { MeasurementSystem, Estimate } from './models/estimate';

// Lookup the 'Estimates' feature state managed by NgRx
const getEstimatesState = createFeatureSelector<EstimatesState>('estimates');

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

const getSelectedId = createSelector(
  getEstimatesState,
  (state: EstimatesState) => state.selectedId
);

const getSelectedEstimateLoaded = createSelector(
  getEstimatesState,
  (state: EstimatesState) => state.selectedEstimateLoaded
);

const getSelectedEstimate = createSelector(
  getAllEstimates,
  getSelectedId,
  (estimates, id) => {
    const result = estimates.find(it => it['id'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

const getSelectedEstimatePhysicalDrawings = createSelector(
  getSelectedEstimate,
  estimate => {
    if (estimate)
      return estimate.physicalDrawings ? estimate.physicalDrawings : []
    else
      return []
  }
);

const getSelectedEstimateMeasurementSystem = createSelector(
  getAllEstimates,
  getSelectedId,
  (estimates, id) => {
    const target = estimates.find(pkp => pkp['id'] === id);
    return target ? target.measurementSystem : undefined;
  }
)

const getIsSelectedEstimateImperial = createSelector(
  getSelectedEstimateMeasurementSystem,
  (uom) => {
    return uom === MeasurementSystem.UsScale ? true : false;
  }
)

const getEstimateLaborChangeSaving = createSelector(
  getEstimatesState,
  (state: EstimatesState) => {
    return state.estimateLaborChangeSaving;
  }
);

const getCurrency = createSelector(
  getAllEstimates,
  getSelectedId,
  (estimates: Estimate[], id: string) => {
    const selectedEstimate = estimates.find(est => est['id'] === id);

    return selectedEstimate ? selectedEstimate.currency : undefined;
  }
);

const getSelectedPhysicalDrawingId = createSelector(
  getEstimatesState,
  (state: EstimatesState) => state.selectedPhysicalDrawingId
);

const getSelectedPhysicalDrawing = createSelector(
  getSelectedId,
  getSelectedEstimatePhysicalDrawings, 
  getSelectedPhysicalDrawingId, (estimateId,physicalDrawings, selectedPhysicalDrawingId) => {
  if (physicalDrawings){
    //No drawing not saved as in the future takeoff will be against the estimate when no drawing selected
    const result = physicalDrawings.find(it => it['id'] === selectedPhysicalDrawingId);
    return result ? result : {id: estimateId, name: "No Drawing"};
  }
    return null;
  }
);

export const estimatesQuery = {
  getLoaded,
  getError,
  getAllEstimates,
  getSelectedEstimateLoaded,
  getSelectedId,
  getSelectedEstimate,
  getSelectedEstimatePhysicalDrawings,
  getSelectedEstimateMeasurementSystem,
  getIsSelectedEstimateImperial,
  getEstimateLaborChangeSaving,
  getCurrency,
  getSelectedPhysicalDrawingId,
  getSelectedPhysicalDrawing
};
