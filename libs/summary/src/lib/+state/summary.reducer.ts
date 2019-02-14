import { SummaryAction, SummaryActionTypes } from './summary.actions';
import { PipingItem } from '../models/piping-item.model';

export const SUMMARY_FEATURE_KEY = 'summary';


export interface SummaryState {
  pipingItems: PipingItem[]; 
  selectedId?: string | number; // which Summary record has been selected
  loaded: boolean; // has the Summary list been loaded
  error?: any; // last none error (if any)
}

export interface SummaryPartialState {
  readonly [SUMMARY_FEATURE_KEY]: SummaryState;
}

export const initialState: SummaryState = {
  pipingItems: [],
  loaded: false
};

export function summaryReducer(state: SummaryState = initialState, action: SummaryAction): SummaryState {
  switch (action.type) {
    case SummaryActionTypes.PipingItemsLoaded: {
      state = {
        ...state,
        pipingItems: action.payload,
        loaded: true
      };
      break;
    }
  }
  return state;
}
