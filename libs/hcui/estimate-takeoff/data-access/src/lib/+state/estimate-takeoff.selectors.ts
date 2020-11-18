import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  ESTIMATETAKEOFF_FEATURE_KEY,
  EstimateTakeoffState,
} from './estimate-takeoff.reducer';

// Lookup the 'EstimateTakeoff' feature state managed by NgRx
export const getEstimateTakeoffState = createFeatureSelector<EstimateTakeoffState>('estimateTakeoff');

export const getEstimateTakeoffActivated = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.activated
);

export const estimateTakeoffQuery = {
  getEstimateTakeoffActivated
}


