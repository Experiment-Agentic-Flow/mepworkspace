import { Action, createReducer, on } from '@ngrx/store';
import * as ESActions from './es-shell.actions';

// STORE/STATE INTERFACE
export interface ESState {
  discipline: string;
  fitting: string;
  url: string;
}

export const initialState: ESState = {
  discipline: 'Piping',
  fitting: 'Bend',
  url: ''
};

// SELECTORS
export const selectUrl = (state: ESState) => state.url;

// REDUCERS
const elementSelectorReducer = createReducer(
  initialState,
  on(ESActions.changeDisciplineAction, (state, { newDiscipline }) => ({
    ...state,
    filterUrl: newDiscipline
  })),
  on(ESActions.changeFittingAction, (state, { newFitting }) => ({
    ...state,
    filterUrl: newFitting
  })),
  on(ESActions.changeUrl, (state, { newUrl }) => ({
    ...state,
    url: newUrl
  }))
);

export function reducer(state: ESState | undefined, action: Action): ESState {
  return elementSelectorReducer(state, action);
}
