import { createFeatureSelector, createSelector } from '@ngrx/store';
import { WbsReferenceData } from './../models/wbsReferenceData';
import { WBS_FEATURE_KEY, WbsState } from './wbs.reducer';

const getWbsState = createFeatureSelector<WbsState>(WBS_FEATURE_KEY);
const getAllWbsReferenceData = createSelector(getWbsState, (state) => state.wbsReferenceDataList);

const getWbsByRegionIndustryName = createSelector(
  getAllWbsReferenceData,
  (wbsReferenceData: WbsReferenceData[], props: { region: string; industry: string; treeName: string }) =>
    wbsReferenceData
      ? wbsReferenceData.find(
          (data) => data.region === props.region && data.industry === props.industry && data.treeName === props.treeName
        )
      : null
);

const getActiveNodes = createSelector(getWbsState, (state) => (state.activeNodes ? state.activeNodes : []));

const getLastCreatedNode = createSelector(getWbsState, (state) => state.lastCreatedNode);

const getWbsByRegionName = createSelector(
  getAllWbsReferenceData,
  (wbsReferenceData: WbsReferenceData[], props: { region: string; treeName: string }) =>
    wbsReferenceData
      ? wbsReferenceData.filter((data) => data.region === props.region && data.treeName === props.treeName)
      : null
);

const getForestId = createSelector(getWbsState, (state) => state.customerForest);

const getNodesLoaded = createSelector(getWbsState, (state) => state.nodesLoaded);

const getAdditionalTreesToCreate = createSelector(getWbsState, (state) => state.additionalTreesToCreate);
const getLastUsedNode = createSelector(getWbsState, (state) => state.lastUsedNode);
const getIsManageWbsSliderOpened = createSelector(getWbsState, (state) => state.isManageWbsSliderOpened);
const getIsWbsUpdateInProgress = createSelector(getWbsState, (state) => state.isWbsUpdateInProgress);
const getDeletedNodes = createSelector(getWbsState, (state) => state.deletedNodes);
const getDefaultNodesCopies = createSelector(getWbsState, (state) =>
  state.defaultNodesCopies ? state.defaultNodesCopies : []
);

//returns active nodes (default nodes and customer nodes) which are still active
//a default node is not active if it is copied in defaultNodesCopies array and has the deleted property set to true
const getFilteredActiveNodes = createSelector(
  getActiveNodes,
  getDefaultNodesCopies,
  (activeNodes, defaultNodesCopies) =>
    activeNodes.filter(
      (node) => !defaultNodesCopies.some((defaultNode) => defaultNode.id === node.id && defaultNode.deleted === true)
    )
);

export const wbsQuery = {
  getAllWbsReferenceData,
  getWbsByRegionIndustryName,
  getActiveNodes,
  getLastCreatedNode,
  getWbsByRegionName,
  getForestId,
  getNodesLoaded,
  getAdditionalTreesToCreate,
  getLastUsedNode,
  getIsManageWbsSliderOpened,
  getIsWbsUpdateInProgress,
  getDeletedNodes,
  getDefaultNodesCopies,
  getFilteredActiveNodes,
};
