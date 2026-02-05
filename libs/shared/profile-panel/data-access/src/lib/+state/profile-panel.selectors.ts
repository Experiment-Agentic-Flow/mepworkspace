import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PROFILE_PANEL_FEATURE_KEY, ProfilePanelState } from './profile-panel.reducer';

const selectProfilePanelState = createFeatureSelector<ProfilePanelState>(PROFILE_PANEL_FEATURE_KEY);

const selectProfile = createSelector(
  selectProfilePanelState,
  (state: ProfilePanelState) => state.profile
);

const selectLoading = createSelector(
  selectProfilePanelState,
  (state: ProfilePanelState) => state.loading
);

const selectError = createSelector(
  selectProfilePanelState,
  (state: ProfilePanelState) => state.error
);

export const ProfilePanelSelectors = {
  selectProfile,
  selectLoading,
  selectError,
};
