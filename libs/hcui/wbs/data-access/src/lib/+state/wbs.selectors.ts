import { createFeatureSelector, createSelector } from '@ngrx/store';
import { WbsReferenceData } from './../models/wbsReferenceData';
import { WBS_FEATURE_KEY, WbsState } from './wbs.reducer';
import { Tier } from '@hcworkspace/hcui/wbs/model';
import { SortingService } from '@hcworkspace/shared/utilities/sorting';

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

const getWbsByRegion = createSelector(
  getAllWbsReferenceData,
  (wbsReferenceData: WbsReferenceData[], props: { region: string }) =>
    wbsReferenceData ? wbsReferenceData.filter((data) => data.region === props.region) : null
);

const getWbsByIndustryRegionTier = createSelector(
  getWbsByRegionTier,
  (wbsReferenceData: WbsReferenceData[], props: { region: string; industry: string; tier: Tier }) =>
    wbsReferenceData ? wbsReferenceData.filter((data) => data.industry === props.industry) : []
);

//WBS forest
const getForestId = createSelector(getWbsState, (state) => state.customerForest);

//WBS trees
const getAdditionalTreesToCreate = createSelector(getWbsState, (state) => state.additionalTreesToCreate);

//WBS nodes
const getNodesLoaded = createSelector(getWbsState, (state) => state.nodesLoaded);
const getSelectedNodesExtended = createSelector(getWbsState, (state) => state.selectedNodesExtended);
const getSelectedTagsForMultipleDuplicate = createSelector(
  getWbsState,
  (state) => state.selectedTagsForMultipleDuplicate
);

const getAllWbsNodes = createSelector(getWbsState, (state) =>
  SortingService.sortDataByProperty(state.activeNodes.concat(state.deletedNodes), 'nodeName')
);

//getActiveNodes - returns the default nodes and customer nodes
//a default node is always considered active because is managed by the application and not the customer
const getActiveNodes = createSelector(getWbsState, (state) => (state.activeNodes ? state.activeNodes : []));

const getLastCreatedNode = createSelector(getWbsState, (state) => state.lastCreatedNode);
const getDeletedNodes = createSelector(getWbsState, (state) => state.deletedNodes);
const getDefaultNodeCopies = createSelector(getWbsState, (state) =>
  state.defaultNodeCopies ? state.defaultNodeCopies : []
);

//getFilteredActiveNodes - returns filtered active nodes (default nodes and customer nodes) which are still active
//a default node is not active if it is copied in defaultNodeCopies array and has the deleted property set to true
const getFilteredActiveNodes = createSelector(getActiveNodes, getDefaultNodeCopies, (activeNodes, defaultNodeCopies) =>
  SortingService.sortDataByProperty(
    activeNodes.filter(
      (node) => !defaultNodeCopies.some((defaultNode) => defaultNode.id === node.id && defaultNode.deleted === true)
    ),
    'nodeName'
  )
);

//WBS progress
const getIsWbsUpdateInProgress = createSelector(getWbsState, (state) => state.isWbsUpdateInProgress);

const getSelectedCategory = createSelector(getWbsState, (state) => state.selectedCategory);
const getCustomerTrees = createSelector(getWbsState, (state) => state.customerTrees);

export const wbsQuery = {
  getAllWbsReferenceData,
  getWbsReferenceDataTree,
  getWbsByRegionTier,
  getWbsByRegion,
  getWbsByIndustryRegionTier,
  getForestId,
  getAdditionalTreesToCreate,
  getNodesLoaded,
  getActiveNodes,
  getLastCreatedNode,
  getDeletedNodes,
  getDefaultNodeCopies,
  getFilteredActiveNodes,
  getIsWbsUpdateInProgress,
  getSelectedNodesExtended,
  getSelectedTagsForMultipleDuplicate,
  getSelectedCategory,
  getCustomerTrees,
  getAllWbsNodes,
};
