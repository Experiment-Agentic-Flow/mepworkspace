import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TYPICALS_FEATURE_KEY, TypicalsState } from './typicals.reducer';

const getTypicalsState = createFeatureSelector<TypicalsState>(TYPICALS_FEATURE_KEY);
const getIsTypicalSuccessfullyCreated = createSelector(getTypicalsState, (state) => state.isTypicalSuccessfullyCreated);
const getIsExistingTypical = createSelector(getTypicalsState, (state) => state.isExistingTypical );
const getIsTypicalSuccessfullyUpdated = createSelector(getTypicalsState, (state) => state.isTypicalSuccessfullyUpdated);
const getTypicalLineItems = createSelector(getTypicalsState, (state) => state.typicalLineItems);


export const typicalsQuery = {
  getIsTypicalSuccessfullyCreated,
  getIsExistingTypical,
  getIsTypicalSuccessfullyUpdated,
  getTypicalLineItems,
};
