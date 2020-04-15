/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';
import { UserDetails } from 'libs/shared/user-info/src/lib/models/user-details.models';

/**
 * Requests the user info
 */
export const getUserInfo = createAction('[User-Info] Get user info');

/**
 * Load user info successfuly
 */
export const loadUserInfoSuccess = createAction(
  '[User-Info] Load user info success',
  props<{ userDetails: UserDetails }>()
);

/**
 * Load user info failed
 */
export const loadUserInfoFail = createAction('[User-Info] Load user info fail');
