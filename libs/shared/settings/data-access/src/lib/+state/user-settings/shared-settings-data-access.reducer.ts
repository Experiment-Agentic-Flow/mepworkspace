import { createReducer, on, Action } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';

import * as SharedSettingsDataAccessActions from './shared-settings-data-access.actions';
import { SharedSettingsDataAccessEntity } from './shared-settings-data-access.models';

export const SHARED_SETTINGS_DATA_ACCESS_FEATURE_KEY = 'sharedSettingsDataAccess';

export interface State extends EntityState<SharedSettingsDataAccessEntity> {
  selectedId?: string | number; // which SharedSettingsDataAccess record has been selected
  loaded: boolean; // has the SharedSettingsDataAccess list been loaded
  error?: string | null; // last known error (if any)
}

export interface SharedSettingsDataAccessPartialState {
  readonly [SHARED_SETTINGS_DATA_ACCESS_FEATURE_KEY]: State;
}

export const sharedSettingsDataAccessAdapter: EntityAdapter<SharedSettingsDataAccessEntity> = createEntityAdapter<
  SharedSettingsDataAccessEntity
>();

export const initialState: State = sharedSettingsDataAccessAdapter.getInitialState({
  // set initial required properties
  loaded: false,
});

const sharedSettingsDataAccessReducer = createReducer(
  initialState,
  on(SharedSettingsDataAccessActions.loadSharedSettingsDataAccess, (state) => ({
    ...state,
    loaded: false,
    error: null,
  })),
  on(SharedSettingsDataAccessActions.loadSharedSettingsDataAccessSuccess, (state, { sharedSettingsDataAccess }) =>
    sharedSettingsDataAccessAdapter.setAll(sharedSettingsDataAccess, { ...state, loaded: true })
  ),
  on(SharedSettingsDataAccessActions.loadSharedSettingsDataAccessFailure, (state, { error }) => ({ ...state, error }))
);

export function reducer(state: State | undefined, action: Action) {
  return sharedSettingsDataAccessReducer(state, action);
}
