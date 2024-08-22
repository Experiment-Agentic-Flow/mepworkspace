import { Action, createReducer } from '@ngrx/store';

export const SEARCH_FEATURE_KEY = 'search';

export interface SearchState {
}

export interface SearchPartialState {
    readonly [SEARCH_FEATURE_KEY]: SearchState;
}

export const initialState: SearchState = {};

const searchReducer = createReducer(
    initialState,
);

export const reducer = (state: SearchState | undefined, action: Action) => {
    const SearchState = {};
    return searchReducer(SearchState, action);
};