import { SummaryAction, SummaryActionTypes } from './summary.actions';

export const SUMMARY_FEATURE_KEY = 'summary';

/**
 * Interface for the 'Summary' data used in
 *  - SummaryState, and
 *  - summaryReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Entity {}

export interface SummaryState {
  list: Entity[]; // list of Summary; analogous to a sql normalized table
  selectedId?: string | number; // which Summary record has been selected
  loaded: boolean; // has the Summary list been loaded
  error?: any; // last none error (if any)
}

export interface SummaryPartialState {
  readonly [SUMMARY_FEATURE_KEY]: SummaryState;
}

export const initialState: SummaryState = {
  list: [],
  loaded: false
};

export function summaryReducer(state: SummaryState = initialState, action: SummaryAction): SummaryState {
  switch (action.type) {
    case SummaryActionTypes.SummaryLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }
  }
  return state;
}
