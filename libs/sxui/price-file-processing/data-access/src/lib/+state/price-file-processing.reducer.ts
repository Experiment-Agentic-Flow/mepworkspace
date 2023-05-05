import { createReducer, on, Action } from '@ngrx/store';

import * as PriceFileProcessingActions from './price-file-processing.actions';

export const PRICE_FILE_PROCESSING_FEATURE_KEY = 'priceFileProcessing';

export interface PriceFileProcessingState {
  selectedId?: string | number; // which PriceFileProcessing record has been selected
  loaded: boolean; // has the PriceFileProcessing list been loaded
  error?: string | null; // last known error (if any)
  priceFileUploadPopupVisible: boolean;
}

export interface PriceFileProcessingPartialState {
  readonly [PRICE_FILE_PROCESSING_FEATURE_KEY]: PriceFileProcessingState;
}

export const initialPriceFileProcessingState: PriceFileProcessingState = {
  // set initial required properties
  loaded: false,
  priceFileUploadPopupVisible: false,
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
  })
);

export function priceFileProcessingReducer(state: PriceFileProcessingState | undefined, action: Action) {
  return reducer(state, action);
}
