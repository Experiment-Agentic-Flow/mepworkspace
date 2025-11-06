import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DataAccessState, FABUI_FEATURE_KEY } from './reducer';

const getDataAccessState = createFeatureSelector<DataAccessState>(FABUI_FEATURE_KEY);
const getSampleStrings = createSelector(getDataAccessState, (state) => state.sampleStrings);
const getError = createSelector(getDataAccessState, (state) => state.error);

export const sampleQuery = {
  getSampleStrings,
  getError,
};
