import { UserProfile } from 'profile-panel-model';
import { Action, createReducer, on } from '@ngrx/store';
import * as ProfilePanelActions from './profile-panel.actions';

export const PROFILE_PANEL_FEATURE_KEY = 'profilePanel';

export interface ProfilePanelState {
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
}

export interface ProfilePanelPartialState {
  readonly [PROFILE_PANEL_FEATURE_KEY]: ProfilePanelState;
}

export const initialState: ProfilePanelState = {
  profile: null,
  loading: false,
  error: null,
};

const profilePanelReducer = createReducer(
  initialState,

  on(ProfilePanelActions.loadUserProfile, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(ProfilePanelActions.loadUserProfileSuccess, (state, { profile }) => ({
    ...state,
    profile,
    loading: false,
    error: null,
  })),

  on(ProfilePanelActions.loadUserProfileFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  }))
);

export function reducer(state: ProfilePanelState | undefined, action: Action) {
  return profilePanelReducer(state, action);
}
