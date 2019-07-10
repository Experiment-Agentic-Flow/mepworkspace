import { Action, createReducer, on } from '@ngrx/store';
import * as ESActions from './es-shell.actions';

export interface ESState {
  filterUrl: string;
}

export const initialState: ESState = {
  filterUrl: ''
};

const elementSelectorReducer = createReducer(
  initialState,
  on(ESActions.exampleOfAction, state => ({
    ...state
  })),
  
  on(ESActions.changeFilterAction, (state, { newUrl }) => ({
    ...state,
    filterUrl: newUrl
  }))
);

export function reducer(state: ESState | undefined, action: Action): ESState {
  return elementSelectorReducer(state, action);
}
