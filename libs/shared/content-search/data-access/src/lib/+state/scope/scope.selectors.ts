import { createSelector } from '@ngrx/store';

export const getScopedFeatureState = (scopeKey: string, featureSelector) => {
  return createSelector(featureSelector, (state) => {
    const scopeState = state[scopeKey];
    return scopeState;
  });
};
