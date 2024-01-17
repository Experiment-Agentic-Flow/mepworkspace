import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PRICE_FILE_PROCESSING_FEATURE_KEY, PriceFileProcessingState } from './price-file-processing.reducer';

// Lookup the 'PriceFileProcessing' feature state managed by NgRx
export const getPriceFileProcessingState = createFeatureSelector<PriceFileProcessingState>(
  PRICE_FILE_PROCESSING_FEATURE_KEY
);

export const isPriceFileUploadPopupVisible = createSelector(
  getPriceFileProcessingState,
  (state) => state.priceFileUploadPopupVisible
);

export const getMetricsList = createSelector(getPriceFileProcessingState, (state) => state.metrics);
