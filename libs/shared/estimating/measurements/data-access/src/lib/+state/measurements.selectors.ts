import { createFeatureSelector, createSelector } from '@ngrx/store';
import { MeasurementsState, MEASUREMENTS_FEATURE_KEY } from './measurements.reducer';

const getMeasurementsState = createFeatureSelector<MeasurementsState>(MEASUREMENTS_FEATURE_KEY);

export const getIsSummaryOpen = createSelector(getMeasurementsState, (state) => state.isSummaryOpen);

export const getTrackingMeasurements = createSelector(getMeasurementsState, (state) => state.trackingMeasurements);

export const getIsSummaryDownloadInProgress = createSelector(
  getMeasurementsState,
  (state) => state.isSummaryDownloadInProgress
);
