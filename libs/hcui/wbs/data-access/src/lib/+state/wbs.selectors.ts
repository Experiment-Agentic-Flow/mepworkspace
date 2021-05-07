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

const getNodes = createSelector(getWbsState, (state) => state.nodes);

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
const getIsManageUpdateInProgress = createSelector(getWbsState, (state) => state.isManageUpdateInProgress);

export const wbsQuery = {
  getAllWbsReferenceData,
  getWbsByRegionIndustryName,
  getNodes,
  getLastCreatedNode,
  getWbsByRegionName,
  getForestId,
  getNodesLoaded,
  getAdditionalTreesToCreate,
  getLastUsedNode,
  getIsManageWbsSliderOpened,
  getIsManageUpdateInProgress
};
