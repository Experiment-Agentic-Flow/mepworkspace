import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TYPICALS_FEATURE_KEY, TypicalsState } from './typicals.reducer';

const getTypicalsState = createFeatureSelector<TypicalsState>(TYPICALS_FEATURE_KEY);
const getIsTypicalSuccessfullyCreated = createSelector(getTypicalsState, (state) => state.isTypicalSuccessfullyCreated);
const getItemsSuccesfullyAddedToTypical = createSelector(
  getTypicalsState,
  (state) => state.itemsSuccesfullyAddedToTypical
);
const getIsExistingTypical = createSelector(getTypicalsState, (state) => state.isExistingTypical);
const getIsTypicalSuccessfullyUpdated = createSelector(getTypicalsState, (state) => state.isTypicalSuccessfullyUpdated);
const getTypicalDefinition = createSelector(getTypicalsState, (state) => state.typicalDefinition);
const getIsErrorOnTypical = createSelector(getTypicalsState, (state) => state.isErrorOnTypical);

export const typicalsQuery = {
  getIsTypicalSuccessfullyCreated,
  getIsExistingTypical,
  getIsTypicalSuccessfullyUpdated,
  getTypicalDefinition,
  getIsErrorOnTypical,
  getItemsSuccesfullyAddedToTypical,
};
