import { createFeatureSelector, createSelector } from '@ngrx/store';
import { USER_PROFILE_FEATURE_KEY, UserProfileState } from './user-profile.reducer';

const selectUserProfileState = createFeatureSelector<UserProfileState>(USER_PROFILE_FEATURE_KEY);

const getProfile = createSelector(selectUserProfileState, (state: UserProfileState) => state.profile);

const getError = createSelector(selectUserProfileState, (state: UserProfileState) => state.error);

export const ProfilePanelSelectors = {
  getProfile,
  getError,
};
