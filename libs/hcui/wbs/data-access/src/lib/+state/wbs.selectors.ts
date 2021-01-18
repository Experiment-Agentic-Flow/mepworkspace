import { WbsReferenceData } from './../models/wbsReferenceData';
import { wbsFeatureKey, WbsState } from './wbs.reducer';
import { createFeatureSelector, createSelector } from '@ngrx/store';

const getWbsState = createFeatureSelector<WbsState>(wbsFeatureKey);
const getAllWbsReferenceData = createSelector(
  getWbsState,
  state => state.wbsReferenceDataList
);

const getReferenceDataEntry = createSelector(
  getAllWbsReferenceData,
  (wbsRefenceData: WbsReferenceData[], props: { treeName: string }) =>
    wbsRefenceData ? wbsRefenceData.find(data => data.treeName === props.treeName) : null
);

export const wbsQuery = {
  getAllWbsReferenceData,
  getReferenceDataEntry
};
