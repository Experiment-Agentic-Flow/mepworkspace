import { createFeatureSelector, createSelector } from '@ngrx/store';
import { EstimatesState, ESTIMATES_FEATURE_KEY } from './estimates.reducer';
import { MeasurementSystem, Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';

// Lookup the 'Estimates' feature state managed by NgRx
const getEstimatesState = createFeatureSelector<EstimatesState>(ESTIMATES_FEATURE_KEY);

const getLoaded = createSelector(getEstimatesState, (state: EstimatesState) => state.loaded);

const getError = createSelector(getEstimatesState, (state: EstimatesState) => state.error);

// const getAllEstimates = createSelector(getEstimatesState, getLoaded, (state: EstimatesState, isLoaded) => {
//   return isLoaded ? state.loadedEstimates : [];
// });

const getEstimatesInfo = createSelector(getEstimatesState, getLoaded, (state: EstimatesState, isLoaded) => {
  return isLoaded ? state.allEstimatesInfo : [];
});

//TODO: rename in currentEstimate
const getSelectedEstimate = createSelector(getEstimatesState, (state: EstimatesState) => state.currentEstimate);

const getSelectedId = createSelector(getSelectedEstimate, (estimates) => {
  if (estimates) return estimates.id;
  else return undefined;
});

//const getSelectedId = createSelector(getEstimatesState, (state: EstimatesState) => state.selectedId);

const getSelectedEstimateLoaded = createSelector(
  getEstimatesState,
  (state: EstimatesState) => state.selectedEstimateLoaded
);

// const getSelectedEstimate = createSelector(getEstimatesInfo, getSelectedId, (estimates, id) => {
//   const result = estimates.find((it) => it['id'] === id);
//   return result ? Object.assign({}, result) : undefined;
// });

const getSelectedEstimateProjectId = createSelector(getSelectedEstimate, (estimate) => {
  if (!estimate) {
    return undefined;
  }

  if (!estimate.projectId) {
    return NO_PROJECT;
  }

  return estimate.projectId;
});

const isEstimateLinkedToProject = createSelector(getSelectedEstimate, (estimate) => {
  return Boolean(estimate?.projectId && estimate.projectId !== NO_PROJECT);
});

const getSelectedEstimatePhysicalDrawings = createSelector(getSelectedEstimate, (estimate) => {
  if (estimate) return estimate.physicalDrawings ? estimate.physicalDrawings : [];
  else return [];
});

const getSelectedEstimateMeasurementSystem = createSelector(getSelectedEstimate, (estimates) => {
  if (estimates) return estimates.measurementSystem;
  else return undefined;
  // const target = estimates.find((pkp) => pkp['id'] === id);
  // return target ? target.measurementSystem : undefined;
});

// const getSelectedEstimateMeasurementSystem = createSelector(getAllEstimates, getSelectedId, (estimates, id) => {
//   const target = estimates.find((pkp) => pkp['id'] === id);
//   return target ? target.measurementSystem : undefined;
// });

const getIsSelectedEstimateImperial = createSelector(getSelectedEstimateMeasurementSystem, (uom) => {
  return uom === MeasurementSystem.UsScale ? true : false;
});

const getEstimateLaborChangeSaving = createSelector(getEstimatesState, (state: EstimatesState) => {
  return state.estimateLaborChangeSaving;
});

const getCurrency = createSelector(getSelectedEstimate, getLoaded, (estimate: Estimate, isLoaded) => {
  const selectedEstimateCurrency = isLoaded ? estimate?.currency : undefined;
  return selectedEstimateCurrency;
});

const getSelectedPhysicalDrawingId = createSelector(
  getEstimatesState,
  (state: EstimatesState) => state.selectedPhysicalDrawingId
);

const getSelectedPhysicalDrawing = createSelector(
  getSelectedEstimatePhysicalDrawings,
  getSelectedPhysicalDrawingId,
  (physicalDrawings, selectedPhysicalDrawingId) => {
    if (physicalDrawings) {
      //No drawing not saved as in the future takeoff will be against the estimate when no drawing selected
      const result = physicalDrawings.find((it) => it['id'] === selectedPhysicalDrawingId);
      return result ? result : undefined;
    }
    return null;
  }
);

const getCurrentStatus = createSelector(getEstimatesInfo, (estimates: Estimate[]) => (id: string) => {
  const estimate = estimates.find((estimate) => estimate.id === id);
  return estimate ? estimate.status : '';
});

const getCurrentLaborUnits = createSelector(getSelectedEstimate, (estimates) => {
  if (estimates) return estimates.laborUnits;
  else return undefined;
});

// const getCurrentLaborUnits = createSelector(getAllEstimates, getSelectedId, (estimates, id) => {
//   const target = estimates.find((pkp) => pkp['id'] === id);
//   return target ? target.laborUnits : undefined;
// });

const getRegion = createSelector(getSelectedEstimate, getLoaded, (estimate: Estimate, isLoaded) => {
  const selectedEstimateRegion = isLoaded && estimate ? estimate.region : null;
  return selectedEstimateRegion;
});

const getIndustry = createSelector(getSelectedEstimate, getLoaded, (estimate: Estimate, isLoaded) => {
  const selectedEstimateIndustry = isLoaded && estimate ? estimate.industry : null;
  return selectedEstimateIndustry;
});

const getSpinnerState = createSelector(getEstimatesState, (state) => state.isSpinnerVisible);

const getActionResultState = createSelector(getEstimatesState, (state) => state.isActionResultSuccessfull);

const getIsMetric = createSelector(getSelectedEstimate, getSelectedId, (estimates, id) => {
  if (estimates) return estimates.measurementSystem === MeasurementSystem.MetricScale;
  else return false;
});

// const getIsMetric = createSelector(getAllEstimates, getSelectedId, (estimates, id) => {
//   return estimates.find((estimate) => estimate.id === id)?.measurementSystem === MeasurementSystem.MetricScale;
// });

const getSubJobs = createSelector(getSelectedEstimate, (estimate: Estimate) => {
  if (estimate) return estimate.subJobs ? estimate.subJobs : [];
  else return [];
});

const getSelectedSubJob = createSelector(getEstimatesState, (state: EstimatesState) => state.selectedSubJob);

const getPendingUpdate = createSelector(getEstimatesState, (state: EstimatesState) => state.pendingUpdate);

const getNextEstimate = createSelector(getEstimatesState, (state: EstimatesState) => state.nextEstimate);

export const estimatesQuery = {
  getLoaded,
  getError,  
  getEstimatesInfo,
  getSelectedEstimateLoaded,
  getSelectedId,
  getSelectedEstimate,
  getSelectedEstimateProjectId,
  isEstimateLinkedToProject,
  getSelectedEstimatePhysicalDrawings,
  getSelectedEstimateMeasurementSystem,
  getIsSelectedEstimateImperial,
  getEstimateLaborChangeSaving,
  getCurrency,
  getSelectedPhysicalDrawingId,
  getSelectedPhysicalDrawing,
  getCurrentStatus,
  getCurrentLaborUnits,
  getRegion,
  getIndustry,
  getSpinnerState,
  getActionResultState,
  getIsMetric,
  getSubJobs,
  getSelectedSubJob,
  getPendingUpdate,
  getNextEstimate,
};
