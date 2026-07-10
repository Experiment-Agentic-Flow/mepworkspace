import { FileCountResult, FileSearchMatch } from '@hcworkspace/shared/estimating/text-search/model';
import { Action, createReducer, on } from '@ngrx/store';
import { AllDrawingsTextSearchActions, TextSearchActions } from './text-search.actions';

export const TEXT_SEARCH_FEATURE_KEY = 'textSearch';

export interface TextSearchState {
  status: 'idle' | 'loading' | 'success' | 'failure';
  isTextExtractionInProgress: boolean;
  drawingId: string | null;
  query: string | null;
  matches: FileSearchMatch[];
  error: unknown;
}

export interface AllDrawingsTextSearchState {
  countStatus: 'idle' | 'loading' | 'success' | 'failure';
  query: string | null;
  estimateId: string | null;
  counts: FileCountResult[];
  error: unknown;
}

export interface TextSearchFeatureState {
  textSearch: TextSearchState;
  allDrawingsTextSearch: AllDrawingsTextSearchState;
}

const initialTextSearchState: TextSearchFeatureState = {
  textSearch: {
    status: 'idle',
    isTextExtractionInProgress: false,
    drawingId: null,
    query: null,
    matches: [],
    error: null,
  },
  allDrawingsTextSearch: {
    countStatus: 'idle',
    query: null,
    estimateId: null,
    counts: [],
    error: null,
  },
};

const reducer = createReducer(
  initialTextSearchState,
  on(TextSearchActions.searchDrawing, (state, action) => ({
    ...state,
    textSearch: {
      ...state.textSearch,
      status: 'loading' as const,
      drawingId: action.drawingId,
      query: action.query,
      matches: [],
      error: null,
    },
  })),
  on(TextSearchActions.searchDrawingSuccess, (state, action) => ({
    ...state,
    textSearch: {
      ...state.textSearch,
      status: 'success' as const,
      matches: action.matches,
      error: null,
    },
  })),
  on(TextSearchActions.searchDrawingFailure, (state, action) => ({
    ...state,
    textSearch: {
      ...state.textSearch,
      status: 'failure' as const,
      matches: [],
      error: action.error,
    },
  })),
  on(TextSearchActions.clearTextSearch, (state) => ({
    ...state,
    textSearch: {
      status: 'idle' as const,
      isTextExtractionInProgress: false,
      drawingId: null,
      query: null,
      matches: [],
      error: null,
    },
  })),
  on(TextSearchActions.triggerTextExtraction, (state) => ({
    ...state,
    textSearch: {
      ...state.textSearch,
      isTextExtractionInProgress: true,
    },
  })),
  on(
    TextSearchActions.triggerTextExtractionSuccess,
    TextSearchActions.triggerTextExtractionFailure,
    (state) => ({
      ...state,
      textSearch: {
        ...state.textSearch,
        isTextExtractionInProgress: false,
      },
    })
  ),
  on(AllDrawingsTextSearchActions.countAllDrawings, (state, action) => ({
    ...state,
    allDrawingsTextSearch: {
      ...state.allDrawingsTextSearch,
      countStatus: 'loading' as const,
      estimateId: action.estimateId,
      query: action.query,
      counts: [],
      error: null,
    },
  })),
  on(AllDrawingsTextSearchActions.countAllDrawingsSuccess, (state, action) => ({
    ...state,
    allDrawingsTextSearch: {
      ...state.allDrawingsTextSearch,
      countStatus: 'success' as const,
      counts: action.counts,
      error: null,
    },
  })),
  on(AllDrawingsTextSearchActions.countAllDrawingsFailure, (state, action) => ({
    ...state,
    allDrawingsTextSearch: {
      ...state.allDrawingsTextSearch,
      countStatus: 'failure' as const,
      counts: [],
      error: action.error,
    },
  })),
  on(AllDrawingsTextSearchActions.clearAllDrawingsTextSearch, (state) => ({
    ...state,
    allDrawingsTextSearch: {
      countStatus: 'idle' as const,
      query: null,
      estimateId: null,
      counts: [],
      error: null,
    },
  }))
);

export function textSearchReducer(state: TextSearchFeatureState | undefined, action: Action) {
  return reducer(state, action);
}
