import { SearchResult } from '@hcworkspace/shared/autocount/model';
import { Action, createReducer, on } from '@ngrx/store';
import { loadSearches, loadSearchesSuccess } from './autocount.actions';

export const AUTOCOUNT_FEATURE_KEY = 'autocount';

export interface AutocountState {
  activeDrawingUrl: string;
  activeDrawingSearches: SearchResult[];
}

export interface AutocountPartialState {
  readonly [AUTOCOUNT_FEATURE_KEY]: AutocountState;
}

export const initialState: AutocountState = {
  activeDrawingUrl: null,
  activeDrawingSearches: null,
};

const reducer = createReducer(
  initialState,
  on(loadSearches, (state, action) => {
    if (action.drawingUrl !== state.activeDrawingUrl) {
      state = {
        ...state,
        activeDrawingUrl: action.drawingUrl,
        activeDrawingSearches: [],
      };
    }
    return state;
  }),
  on(loadSearchesSuccess, (state, action) => {
    if (action.drawingUrl === state.activeDrawingUrl) {
      state = {
        ...state,
        activeDrawingSearches: action.searchResults,
      };
    }
    return state;
  })
);

export function autocountReducer(state: AutocountState | undefined, action: Action) {
  return reducer(state, action);
}
