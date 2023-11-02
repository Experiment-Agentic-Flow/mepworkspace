import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as LoadActions from './load.actions';
import { LoadEntity } from './load.models';
import { ButtonStatus } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

export const LOAD_FEATURE_KEY = 'load';

export interface LoadState extends LoadEntity, ButtonStatus {
  loadId?: string | undefined; // which Load record has been selected
  loaded: boolean; // has the Load list been loaded
  error?: string | null; // last known error (if any)
  projectId?: string | undefined;
  loadEntity?: LoadEntity
}

export interface LoadPartialState {
  readonly [LOAD_FEATURE_KEY]: LoadState;
}

export const loadAdapter: EntityAdapter<LoadEntity> = createEntityAdapter<LoadEntity>();

export const initialLoadState: LoadState = loadAdapter.getInitialState({
  // set initial required properties
  loaded: false,
  isApplyEnabled: false,
  isApplying: false
});

const reducer = createReducer(
  initialLoadState,
  on(LoadActions.getLoadOptions, (state) => ({ ...state, loaded: false, error: null })), 
  on(LoadActions.getLoadOptionsSuccess, (state, { projectId, loadId, load }) => ({
    ...state,
    projectId: projectId,
    loadId: loadId,
    loaded: true,
    loadEntity: load,
  })),
  on(LoadActions.getLoadOptionsFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(LoadActions.updateLoad, (state) => ({ ...state, loaded: false, error: null })),
  on(LoadActions.updateLoadSuccess, (state, { applyResponse }) => ({
    ...state,
    loaded: true,
    applySuccess: applyResponse.success,
    applyErrors: applyResponse.errors
  })),
  on(LoadActions.updateLoadFailure, (state, { error }) => ({ ...state, error: error, loaded: true })),
);

export function loadReducer(state: LoadState | undefined, action: Action) {
  return reducer(state, action);
}
