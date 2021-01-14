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
  (wbsRefenceData: WbsReferenceData[], props: { region: string, industry: string, treeName: string }) =>
  wbsRefenceData ? wbsRefenceData.find(data => data.region === props.region && data.industry === props.industry && data.treeName === props.treeName) : null
);

const getReferenceDataTreeId = createSelector(
  getWbsState,
  state => state.customerReferenceTreeId
);

const getNodes = createSelector(
  getWbsState,
  state => state.nodes
);

export const wbsQuery = {
  getAllWbsReferenceData,
  getWbsByRegionIndustryName,
  getReferenceDataTreeId,
  getNodes
};
