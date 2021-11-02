import { SearchResult } from '@hcworkspace/shared/autocount/model';
import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { AutocountActionsUnion, loadAutocountSuccess, loadSearchResults } from './autocount.actions';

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

// TODO: createReducer
export function autocountReducer(state: AutocountState = initialState, action: AutocountActionsUnion): AutocountState {
  switch (action.type) {
    case loadSearchResults.type: {
      if (action.drawingUrl !== state.activeDrawingUrl) {
        state = {
          ...state,
          activeDrawingUrl: action.drawingUrl,
          activeDrawingSearches: [],
        };
      }
      break;
    }
    case loadAutocountSuccess.type: {
      if (action.drawingUrl === state.activeDrawingUrl) {
        state = {
          ...state,
          activeDrawingSearches: action.searchResults,
        };
      }
      break;
    }
  }

  return state;
}
