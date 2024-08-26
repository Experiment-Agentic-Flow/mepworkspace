import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TYPICALS_FEATURE_KEY, TypicalsState } from './typicals.reducer';

const getTypicalsState = createFeatureSelector<TypicalsState>(TYPICALS_FEATURE_KEY);
const getIsTypicalSuccessfullyCreated = createSelector(getTypicalsState, (state) => state.isTypicalSuccessfullyCreated);
const getIsTypicalItemExists = createSelector(getTypicalsState, (state) => state.typicalItemExists );

export const typicalsQuery = {
  getIsTypicalSuccessfullyCreated,
  getIsTypicalItemExists
};
