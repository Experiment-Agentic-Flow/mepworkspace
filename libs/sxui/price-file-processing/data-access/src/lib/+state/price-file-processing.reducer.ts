import { createReducer, on, Action } from '@ngrx/store';

import * as PriceFileProcessingActions from './price-file-processing.actions';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { MetricsResponseModel } from '@hcworkspace/sxui/price-file-processing/model';

export const PRICE_FILE_PROCESSING_FEATURE_KEY = 'priceFileProcessing';

export interface PriceFileProcessingState {
  selectedId?: string | number; // which PriceFileProcessing record has been selected
  loaded: boolean; // has the PriceFileProcessing list been loaded
  error?: string | null; // last known error (if any)
  priceFileUploadPopupVisible: boolean;
  metrics: Paginated<MetricsResponseModel>;
}

export interface PriceFileProcessingPartialState {
  readonly [PRICE_FILE_PROCESSING_FEATURE_KEY]: PriceFileProcessingState;
}

export const initialPriceFileProcessingState: PriceFileProcessingState = {
  // set initial required properties
  loaded: false,
  priceFileUploadPopupVisible: false,
  metrics: null,
};

const reducer = createReducer(
  initialPriceFileProcessingState,
  on(PriceFileProcessingActions.openPriceFileUploadPopUp, (state, action) => {
    return {
      ...state,
      priceFileUploadPopupVisible: action.priceFileUploadPopupRequest.flag,
    };
  }),

  on(PriceFileProcessingActions.closePriceFileUploadPopUp, (state, action) => {
    return {
      ...state,
      priceFileUploadPopupVisible: action.priceFileUploadPopupRequest.flag,
    };
  }),
  on(PriceFileProcessingActions.getMetricsSuccess, (state, action) => ({
    ...state,
    metrics: {
      ...action.metrics,
      items: action.metrics?.items.map((metric) => {
        const totalItems = Number(metric.totalItems);
        const totalErrors = Number(metric.totalErrors);
        const processedItems = totalItems - totalErrors;
        const processedPercentage = totalErrors ? (processedItems / totalItems) * 100 : 100;
        return {
          ...metric,
          processedItems,
          processedPercentage,
        };
      }),
    },
  }))
);

export function priceFileProcessingReducer(state: PriceFileProcessingState | undefined, action: Action) {
  return reducer(state, action);
}
