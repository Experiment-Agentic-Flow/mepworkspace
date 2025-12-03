import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { estimatesQuery, ESTIMATES_FEATURE_KEY } from '@hcworkspace/shared/estimating/estimates/data-access';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { HcuiEstimatesState } from './estimates.reducer';
import { cloneDeep } from 'lodash';
import { wbsQuery, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';

const getEstimatesState = createFeatureSelector<HcuiEstimatesState>(ESTIMATES_FEATURE_KEY);

const getEstimatesForProjectStatus = createSelector(getEstimatesState, (state) => state.estimatesForProjectStatus);

const getWbsTreeList = createSelector(
  estimatesQuery.getSelectedEstimate,
  estimatesQuery.getLoaded,
  wbsQuery.getAllWbsReferenceData,
  (estimate, isLoaded, allWbsReferenceData: WbsReferenceData[]) => {
    const selectedEstimateWbsTreeList = isLoaded && estimate ? (estimate as HcuiEstimate).workBreakdownTreeList : [];

    const clonedTreeList = cloneDeep(selectedEstimateWbsTreeList);

    // Map colors from reference data by matching tree name
    if (allWbsReferenceData && allWbsReferenceData.length > 0) {
      clonedTreeList.forEach((wbsTree) => {
        const matchingRefData = allWbsReferenceData.find((refData) => refData.treeName === wbsTree.name);
        if (matchingRefData) {
          wbsTree.color = matchingRefData.color;
        }
      });
    }

    return clonedTreeList;
  }
);

const getPendingEstimate = createSelector(getEstimatesState, (state) => state.pendingEstimate);

const getPendingEstimateMode = createSelector(getEstimatesState, (state) => state.pendingEstimateMode);

const getCreateEstimateInformation = createSelector(getEstimatesState, (state) => state?.createEstimateInformation);

const getIsOnManageEstimate = createSelector(getEstimatesState, (state) => state.isOnManageEstimate);

const getIsInvalidMcaaToken = createSelector(getEstimatesState, (state) => state.isInvalidMcaaToken);

const getEstimateToCreate = createSelector(getEstimatesState, (state) => state.estimateToCreate);

const getIsOnCopyEstimateWithTakeoff = createSelector(getEstimatesState, (state) => state.isOnCopyEstimateWithTakeoff);

export const hcuiEstimatesQuery = {
  getEstimatesForProjectStatus,
  getWbsTreeList,
  getPendingEstimate,
  getPendingEstimateMode,
  getCreateEstimateInformation,
  getIsOnManageEstimate,
  getIsInvalidMcaaToken,
  getEstimateToCreate,
  getIsOnCopyEstimateWithTakeoff,
};
