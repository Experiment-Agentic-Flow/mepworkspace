/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  createFeatureSelector,
  createSelector,
  createReducer,
  on,
  Action
} from '@ngrx/store';

import * as SharedActions from './shared-state.actions';
import { IUser } from 'libs/shared/user-info/src/lib/models/user-details.models';
import { IdentifyService } from '@contentselectorworkspacenew/shared/gainsight';

// -------------------------------USER-INFO--------------------------------------------

/**
 * User info state
 */
export interface UserInfoState {
  user: IUser;
}

/**
 * user info state feature selector
 */
export const getUserInfoState = createFeatureSelector<UserInfoState>(
  'UserInfo'
);

/**
 * Initial user info state
 */
export const initialUserInfoState: UserInfoState = {
  user: undefined
};

/**
 * user info reducer
 */
const userInfoReducers = createReducer(
  initialUserInfoState,
  on(SharedActions.loadUserInfoSuccess, (state, { userDetails }) => ({
    ...state,
    user: userDetails
  })),
  on(SharedActions.loadUserInfoFail, state => ({
    ...state,
    user: IdentifyService.userFields
  }))
);

/**
 * Reducers user info
 * @param state state
 * @param action action
 */
export function reducerUserInfo(
  state: UserInfoState | undefined,
  action: Action
): UserInfoState {
  return userInfoReducers(state, action);
}

/**
 * User details selector
 */
export const getUserDetails = createSelector(
  getUserInfoState,
  (state: UserInfoState) => state.user
);
