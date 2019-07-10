import { Action, createReducer, on } from '@ngrx/store';
import * as ESActions from './es-shell.actions';

// STORE/STATE INTERFACE
export interface ESState {
  filterUrl: string;
  url: string;
}

export const initialState: ESState = {
  filterUrl: '',
  url: ''
};

// SELECTORS
export const selectUrl = (state: ESState) => state.url;

// REDUCERS
const elementSelectorReducer = createReducer(
  initialState,
  on(ESActions.changeFilterAction, (state, { newUrl }) => ({
    ...state,
    filterUrl: newUrl
  })),
  on(ESActions.changeUrl, (state, { newUrl }) => ({
    ...state,
    url: newUrl
  }))
);

export function reducer(state: ESState | undefined, action: Action): ESState {
  return elementSelectorReducer(state, action);
}
