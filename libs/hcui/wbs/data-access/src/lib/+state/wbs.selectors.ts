import { WbsReferenceData } from './../models/wbsReferenceData';
import { wbsFeatureKey, WbsState } from './wbs.reducer';
import { createFeatureSelector, createSelector } from '@ngrx/store';

const getWbsState = createFeatureSelector<WbsState>(wbsFeatureKey);
const getAllWbsReferenceData = createSelector(
  getWbsState,
  state => state.wbsReferenceDataList
);

const getWbsByRegionIndustryName = createSelector(
  getAllWbsReferenceData,
  (wbsReferenceData: WbsReferenceData[], props: { region: string, industry: string, treeName: string }) =>
  wbsReferenceData ? wbsReferenceData.find(data => data.region === props.region && data.industry === props.industry && data.treeName === props.treeName) : null
);

const getNodes = createSelector(
  getWbsState,
  state => state.nodes
);

const getLastCreatedNode = createSelector(
  getWbsState,
  state => state.lastCreatedNode
);

export const wbsQuery = {
  getAllWbsReferenceData,
  getWbsByRegionIndustryName,
  getNodes,
  getLastCreatedNode
};
