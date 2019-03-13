import { SummariesAction, SummariesActionTypes } from './summaries.actions';
import { Summary } from './models/summary';

export const SUMMARIES_FEATURE_KEY = 'summaries';

/**
 * Interface for the 'Summaries' data used in
 *  - SummariesState, and
 *  - summariesReducer
 *
 *  Note: replace if already defined in another module
 */


export interface SummariesState {
  list: Summary[]; // list of Summaries; analogous to a sql normalized table
  selectedId?: string | number; // which Summaries record has been selected
  loaded: boolean; // has the Summaries list been loaded
  error?: any; // last none error (if any)
}

export interface SummariesPartialState {
  readonly [SUMMARIES_FEATURE_KEY]: SummariesState;
}

export const initialSummariesState: SummariesState = {
  list: [],
  loaded: false
};

export function summariesReducer(state: SummariesState = initialSummariesState, action: SummariesAction): SummariesState {
  switch (action.type) {
    case SummariesActionTypes.SummariesLoaded: {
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
