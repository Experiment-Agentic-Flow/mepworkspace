// import { createFeatureSelector, createSelector } from '@ngrx/store';
// import {
//   APPLICATION_SETTINGS_FEATURE_KEY,
//   State,
//   ApplicationSettingsPartialState,
//   applicationSettingsAdapter,
// } from './application-settings.reducer';

// // Lookup the 'ApplicationSettings' feature state managed by NgRx
// export const getApplicationSettingsState = createFeatureSelector<ApplicationSettingsPartialState, State>(
//   APPLICATION_SETTINGS_FEATURE_KEY
// );

// const { selectAll, selectEntities } = applicationSettingsAdapter.getSelectors();

// export const getApplicationSettingsLoaded = createSelector(getApplicationSettingsState, (state: State) => state.loaded);

// export const getApplicationSettingsError = createSelector(getApplicationSettingsState, (state: State) => state.error);

// export const getAllApplicationSettings = createSelector(getApplicationSettingsState, (state: State) =>
//   selectAll(state)
// );

// export const getApplicationSettingsEntities = createSelector(getApplicationSettingsState, (state: State) =>
//   selectEntities(state)
// );

// export const getSelectedId = createSelector(getApplicationSettingsState, (state: State) => state.selectedId);

// export const getSelected = createSelector(
//   getApplicationSettingsEntities,
//   getSelectedId,
//   (entities, selectedId) => selectedId && entities[selectedId]
// );
