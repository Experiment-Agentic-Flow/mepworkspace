import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  SHARED_SETTINGS_DATA_ACCESS_FEATURE_KEY,
  State,
  SharedSettingsDataAccessPartialState,
  sharedSettingsDataAccessAdapter,
} from './shared-settings-data-access.reducer';

// Lookup the 'SharedSettingsDataAccess' feature state managed by NgRx
export const getSharedSettingsDataAccessState = createFeatureSelector<SharedSettingsDataAccessPartialState, State>(
  SHAREDSETTINGSDATAACCESS_FEATURE_KEY
);

const { selectAll, selectEntities } = sharedSettingsDataAccessAdapter.getSelectors();

export const getSharedSettingsDataAccessLoaded = createSelector(
  getSharedSettingsDataAccessState,
  (state: State) => state.loaded
);

export const getSharedSettingsDataAccessError = createSelector(
  getSharedSettingsDataAccessState,
  (state: State) => state.error
);

export const getAllSharedSettingsDataAccess = createSelector(getSharedSettingsDataAccessState, (state: State) =>
  selectAll(state)
);

export const getSharedSettingsDataAccessEntities = createSelector(getSharedSettingsDataAccessState, (state: State) =>
  selectEntities(state)
);

export const getSelectedId = createSelector(getSharedSettingsDataAccessState, (state: State) => state.selectedId);

export const getSelected = createSelector(
  getSharedSettingsDataAccessEntities,
  getSelectedId,
  (entities, selectedId) => selectedId && entities[selectedId]
);
