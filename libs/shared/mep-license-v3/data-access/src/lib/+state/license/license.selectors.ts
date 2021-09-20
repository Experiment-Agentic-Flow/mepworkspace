import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LICENSE_FEATURE_KEY, State, LicensePartialState, licenseAdapter } from './license.reducer';

// Lookup the 'License' feature state managed by NgRx
export const getLicenseState = createFeatureSelector<LicensePartialState, State>(LICENSE_FEATURE_KEY);

const { selectAll, selectEntities } = licenseAdapter.getSelectors();

export const getLicenseLoaded = createSelector(getLicenseState, (state: State) => state.loaded);

export const getLicenseError = createSelector(getLicenseState, (state: State) => state.error);

export const getAllLicense = createSelector(getLicenseState, (state: State) => selectAll(state));

export const getLicenseEntities = createSelector(getLicenseState, (state: State) => selectEntities(state));

export const getSelectedId = createSelector(getLicenseState, (state: State) => state.selectedId);

export const getSelected = createSelector(
  getLicenseEntities,
  getSelectedId,
  (entities, selectedId) => selectedId && entities[selectedId]
);
