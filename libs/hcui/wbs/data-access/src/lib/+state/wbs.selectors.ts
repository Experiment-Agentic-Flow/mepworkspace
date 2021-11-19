import { createFeatureSelector, createSelector } from '@ngrx/store';
import { WbsReferenceData } from './../models/wbsReferenceData';
import { WBS_FEATURE_KEY, WbsState } from './wbs.reducer';
import { Tier } from '@hcworkspace/data-models/estimate-models';

const getWbsState = createFeatureSelector<WbsState>(WBS_FEATURE_KEY);

//WBS reference data
const getAllWbsReferenceData = createSelector(getWbsState, (state) => state.wbsReferenceDataList);

const getWbsReferenceDataTree = createSelector(
  getAllWbsReferenceData,
  (wbsReferenceData: WbsReferenceData[], props: { region: string; industry: string; tier: Tier; treeName: string }) =>
    wbsReferenceData
      ? wbsReferenceData.find(
          (data) =>
            data.region === props.region &&
            data.industry === props.industry &&
            data.tier === props.tier &&
            data.treeName === props.treeName
        )
      : null
);

const getWbsByRegionTier = createSelector(
  getAllWbsReferenceData,
  (wbsReferenceData: WbsReferenceData[], props: { region: string; tier: Tier }) =>
    wbsReferenceData
      ? wbsReferenceData.filter((data) => data.region === props.region && data.tier === props.tier)
      : null
);

const getWbsByIndustryRegionTier = createSelector(
  getWbsByRegionTier,
  (wbsReferenceData: WbsReferenceData[], props: { region: string; industry: string; tier: Tier }) =>
    wbsReferenceData
      ? wbsReferenceData.filter((data) => data.industry === props.industry)
      : []
);

const getTreeIdColors = createSelector(
  getAllWbsReferenceData,
  (wbsReferenceData: WbsReferenceData[], props: { treeIds: string[] }) =>
    wbsReferenceData
      ? wbsReferenceData
          .filter((data) => props.treeIds.find((treeId) => treeId === data.treeId))
          .map((data) => {
            return {
              treeId: data.treeId, 
              color: data.color
            };
          })
      : []
);

//WBS forest
const getForestId = createSelector(getWbsState, (state) => state.customerForest);

//WBS trees
const getAdditionalTreesToCreate = createSelector(getWbsState, (state) => state.additionalTreesToCreate);

//WBS nodes
const getNodesLoaded = createSelector(getWbsState, (state) => state.nodesLoaded);

//getActiveNodes - returns the default nodes and customer nodes
//a default node is always considered active because is managed by the application and not the customer
const getActiveNodes = createSelector(getWbsState, (state) => (state.activeNodes ? state.activeNodes : []));

const getLastCreatedNode = createSelector(getWbsState, (state) => state.lastCreatedNode);
const getLastUsedNode = createSelector(getWbsState, (state) => state.lastUsedNode);
const getDeletedNodes = createSelector(getWbsState, (state) => state.deletedNodes);
const getDefaultNodeCopies = createSelector(getWbsState, (state) =>
  state.defaultNodeCopies ? state.defaultNodeCopies : []
);

//getFilteredActiveNodes - returns filtered active nodes (default nodes and customer nodes) which are still active
//a default node is not active if it is copied in defaultNodeCopies array and has the deleted property set to true
const getFilteredActiveNodes = createSelector(getActiveNodes, getDefaultNodeCopies, (activeNodes, defaultNodeCopies) =>
  activeNodes.filter(
    (node) => !defaultNodeCopies.some((defaultNode) => defaultNode.id === node.id && defaultNode.deleted === true)
  )
);

//WBS progress
const getIsManageWbsSliderOpened = createSelector(getWbsState, (state) => state.isManageWbsSliderOpened);
const getIsWbsUpdateInProgress = createSelector(getWbsState, (state) => state.isWbsUpdateInProgress);

const getLastUsedWorkBreakdowns = createSelector(getWbsState, (state) => state.lastUsedWorkBreakdowns);

export const wbsQuery = {
  getAllWbsReferenceData,
  getWbsReferenceDataTree,
  getWbsByRegionTier,
  getWbsByIndustryRegionTier,
  getForestId,
  getAdditionalTreesToCreate,
  getNodesLoaded,
  getActiveNodes,
  getLastCreatedNode,
  getLastUsedNode,
  getDeletedNodes,
  getDefaultNodeCopies,
  getFilteredActiveNodes,
  getIsManageWbsSliderOpened,
  getIsWbsUpdateInProgress,
  getLastUsedWorkBreakdowns,
  getTreeIdColors
};
