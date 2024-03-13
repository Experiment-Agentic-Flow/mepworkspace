import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { estimatesQuery, ESTIMATES_FEATURE_KEY } from '@hcworkspace/shared/estimating/estimates/data-access';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { HcuiEstimatesState } from './estimates.reducer';

const getEstimatesState = createFeatureSelector<HcuiEstimatesState>(ESTIMATES_FEATURE_KEY);

const getEstimatesForProjectStatus = createSelector(getEstimatesState, (state) => state.estimatesForProjectStatus);

const getHasEstimatesWithoutAProject = createSelector(getEstimatesState, (state) => state.hasEstimatesWithoutProject);

const getWbsTreeList = createSelector(
  estimatesQuery.getSelectedEstimate,
  estimatesQuery.getLoaded,
  (estimate, isLoaded) => {
    const selectedEstimateWbsTreeList = isLoaded && estimate ? (estimate as HcuiEstimate).workBreakdownTreeList : [];
    return selectedEstimateWbsTreeList;
  }
);

const getPendingEstimate = createSelector(getEstimatesState, (state) => state.pendingEstimate);

const getPendingEstimateMode = createSelector(getEstimatesState, (state) => state.pendingEstimateMode);

const getDuplicateEstimateInformation = createSelector(getEstimatesState, (state) => state?.duplicateEstimateInformation);

const getManagedEstimate = createSelector(getEstimatesState, (state) => state.managedEstimate);

const getManagedEstimatePageFrom = createSelector(getEstimatesState, (state) => state.managedEstimatePageFrom);

export const hcuiEstimatesQuery = {
  getEstimatesForProjectStatus,
  getHasEstimatesWithoutAProject,
  getWbsTreeList,
  getPendingEstimate,
  getPendingEstimateMode,
  getDuplicateEstimateInformation,
  getManagedEstimate,
  getManagedEstimatePageFrom
};
