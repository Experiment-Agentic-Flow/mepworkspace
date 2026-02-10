import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PROFILE_PANEL_FEATURE_KEY, ProfilePanelState } from './profile-panel.reducer';

const selectProfilePanelState = createFeatureSelector<ProfilePanelState>(PROFILE_PANEL_FEATURE_KEY);

const getProfile = createSelector(selectProfilePanelState, (state: ProfilePanelState) => state.profile);

const getError = createSelector(selectProfilePanelState, (state: ProfilePanelState) => state.error);

export const ProfilePanelSelectors = {
  getProfile,
  getError,
};
