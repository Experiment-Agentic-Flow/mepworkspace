import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CABLE_FEATURE_KEY, CableState } from './cable.reducer';

// Lookup the 'Cable' feature state managed by NgRx
export const getCableState = createFeatureSelector<CableState>(CABLE_FEATURE_KEY);

export const isLoaded = createSelector(getCableState, (state: CableState) => state.loaded);
export const fetchedCable = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState);
export const fetchedEuroClassificationOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.euroClassification);
export const fetchedLengthOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.length);
