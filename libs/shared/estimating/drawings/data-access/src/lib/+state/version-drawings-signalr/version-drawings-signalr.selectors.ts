import { createFeatureSelector, createSelector } from '@ngrx/store';
import { VERSION_DRAWINGS_SIGNALR_FEATURE_KEY, VersionDrawingsSignalRState } from './version-drawings-signalr.reducer';

const getVersionDrawingsSignalRState = createFeatureSelector<VersionDrawingsSignalRState>(
  VERSION_DRAWINGS_SIGNALR_FEATURE_KEY
);

export const getHubStatuses = createSelector(
  getVersionDrawingsSignalRState,
  (state: VersionDrawingsSignalRState) => state.hubStatuses
);
