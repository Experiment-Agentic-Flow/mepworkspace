import { Action, createReducer, on } from '@ngrx/store';
import * as ESActions from './es-shell.actions';

export interface ESState {}

export const initialState: ESState = {};

const elementSelectorReducer = createReducer(
  initialState,
  on(ESActions.exampleOfAction, state => ({
    ...state
  }))
);

export function reducer(state: ESState | undefined, action: Action): ESState {
  return elementSelectorReducer(state, action);
}
