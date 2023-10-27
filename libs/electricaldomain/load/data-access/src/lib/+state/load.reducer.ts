import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as LoadActions from './load.actions';
import { LoadEntity } from './load.models';

export const LOAD_FEATURE_KEY = 'load';

export interface LoadState extends EntityState<LoadEntity> {
  selectedId?: string | number; // which Load record has been selected
  loaded: boolean; // has the Load list been loaded
  error?: string | null; // last known error (if any)
}

export interface LoadPartialState {
  readonly [LOAD_FEATURE_KEY]: LoadState;
}

export const loadAdapter: EntityAdapter<LoadEntity> = createEntityAdapter<LoadEntity>();

export const initialLoadState: LoadState = loadAdapter.getInitialState({
  // set initial required properties
  loaded: false,
});

const reducer = createReducer(
  initialLoadState,
  on(LoadActions.initLoad, (state) => ({ ...state, loaded: false, error: null })),
  on(LoadActions.loadLoadSuccess, (state, { load }) => loadAdapter.setAll(load, { ...state, loaded: true })),
  on(LoadActions.loadLoadFailure, (state, { error }) => ({ ...state, error }))
);

export function loadReducer(state: LoadState | undefined, action: Action) {
  return reducer(state, action);
}
