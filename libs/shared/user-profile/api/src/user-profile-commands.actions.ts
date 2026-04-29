import { createAction } from '@ngrx/store';

export const loadUserProfile = createAction('[User Profile API] Load User Profile');

export const UserProfileCommands = {
  loadUserProfile,
};
