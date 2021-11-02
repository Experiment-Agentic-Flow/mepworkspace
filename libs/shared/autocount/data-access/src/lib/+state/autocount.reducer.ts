import { SearchResult } from '@hcworkspace/shared/autocount/model';
import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { Action, createReducer, on } from '@ngrx/store';
import { loadAutocountSuccess, loadSearchResults } from './autocount.actions';

export const AUTOCOUNT_FEATURE_KEY = 'autocount';

export interface AutocountState extends EntityState<SearchResult> {
  activeDrawingUrl: string;
  activeDrawingSearches: SearchResult[];
}

export interface AutocountPartialState {
  readonly [AUTOCOUNT_FEATURE_KEY]: AutocountState;
}

export const autocountAdapter: EntityAdapter<SearchResult> = createEntityAdapter<SearchResult>();

export const initialState: AutocountState = autocountAdapter.getInitialState({
  activeDrawingUrl: null,
  activeDrawingSearches: null,
});

const reducer = createReducer(
  initialState,
  on(loadSearchResults, (state, action) => {
    if (action.drawingUrl !== state.activeDrawingUrl) {
      state = {
        ...state,
        activeDrawingUrl: action.drawingUrl,
        activeDrawingSearches: [],
      };
    }
    return state;
  }),
  on(loadAutocountSuccess, (state, action) => {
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
