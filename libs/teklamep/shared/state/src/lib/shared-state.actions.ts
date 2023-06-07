/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';
import { UserDetails } from '@hcworkspace/teklamep/shared/user-info';

// -------------------------------USER-INFO--------------------------------------------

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

// -------------------------------ERROR--------------------------------------------

/** Reset errors and warnings */
export const reset = createAction('[General] Reset');

/** Display error Action */
export const displayError = createAction('[General] Error', props<{ newError: any }>());

/** Display warning Action */
export const displayWarning = createAction(
  '[General] Warning',
  props<{ newWarning: { name: string; type: string } }>()
);
