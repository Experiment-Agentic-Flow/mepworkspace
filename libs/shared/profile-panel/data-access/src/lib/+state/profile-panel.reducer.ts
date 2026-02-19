import { UserProfile } from '@hcworkspace/shared/profile-panel/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as ProfilePanelActions from './profile-panel.actions';

export const PROFILE_PANEL_FEATURE_KEY = 'profilePanel';

export interface ProfilePanelState {
  profile: UserProfile | null;
  error: string | null;
}

export interface ProfilePanelPartialState {
  readonly [PROFILE_PANEL_FEATURE_KEY]: ProfilePanelState;
}

export const initialState: ProfilePanelState = {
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

export function reducer(state: ProfilePanelState | undefined, action: Action) {
  return profilePanelReducer(state, action);
}
