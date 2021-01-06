import { wbsFeatureKey, WbsState } from './wbs.reducer';
import { createFeatureSelector, createSelector } from '@ngrx/store';

const getWbsState = createFeatureSelector<WbsState>(wbsFeatureKey);
const getWbsReferenceData = createSelector(getWbsState, state => state.wbsReferenceData);

const getReferenceDataTree = (treeName: string) =>
 createSelector(getWbsReferenceData, (wbsRefenceData) => wbsRefenceData? wbsRefenceData.find(data => data.treeName === treeName): null);

export const wbsQuery = {
    getWbsReferenceData,
    getReferenceDataTree
}