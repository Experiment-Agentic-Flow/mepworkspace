import { createAction, props } from '@ngrx/store';
import { UserProfile } from '@hcworkspace/shared/profile-panel/model';

export const loadUserProfile = createAction('[Profile Panel] Load User Profile');

export const loadUserProfileSuccess = createAction(
  '[Profile Panel] Load User Profile Success',
  props<{ profile: UserProfile }>()
);

export const loadUserProfileFailure = createAction(
  '[Profile Panel] Load User Profile Failure',
  props<{ error: string }>()
);
