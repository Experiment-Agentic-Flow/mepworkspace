import { UserProfile } from '@hcworkspace/shared/user-profile/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as ProfilePanelActions from './user-profile.actions';

export const USER_PROFILE_FEATURE_KEY = 'userProfile';

export interface UserProfileState {
  profile: UserProfile | null;
  error: string | null;
}

export interface UserProfilePartialState {
  readonly [USER_PROFILE_FEATURE_KEY]: UserProfileState;
}

export const initialState: UserProfileState = {
  profile: null,
  error: null,
};

const profilePanelReducer = createReducer(
  initialState,

  on(ProfilePanelActions.loadUserProfile, (state) => ({
    ...state,
    error: null,
  })),

  on(ProfilePanelActions.loadUserProfileSuccess, (state, { profile }) => ({
    ...state,
    profile,
    error: null,
  })),

  on(ProfilePanelActions.loadUserProfileFailure, (state, { error }) => ({
    ...state,
    error,
  }))
);

export function reducer(state: UserProfileState | undefined, action: Action) {
  return profilePanelReducer(state, action);
}
