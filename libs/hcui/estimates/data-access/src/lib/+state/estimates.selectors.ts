import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { estimatesQuery, ESTIMATES_FEATURE_KEY } from '@hcworkspace/shared/estimating/estimates/data-access';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { HcuiEstimatesState } from './estimates.reducer';
import { WBS_CATEGORIES_COLORS } from '@hcworkspace/hcui/wbs/model';
import { cloneDeep } from 'lodash';

const getEstimatesState = createFeatureSelector<HcuiEstimatesState>(ESTIMATES_FEATURE_KEY);

const getEstimatesForProjectStatus = createSelector(getEstimatesState, (state) => state.estimatesForProjectStatus);

const getWbsTreeList = createSelector(
  estimatesQuery.getSelectedEstimate,
  estimatesQuery.getLoaded,
  (estimate, isLoaded) => {
    const selectedEstimateWbsTreeList = isLoaded && estimate ? (estimate as HcuiEstimate).workBreakdownTreeList : [];

    const clonedTreeList = cloneDeep(selectedEstimateWbsTreeList);
    //map the color of the wbs category by wbs tree name
    clonedTreeList.forEach((wbsTree) => {
      wbsTree.color = WBS_CATEGORIES_COLORS[wbsTree.name];
    });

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
