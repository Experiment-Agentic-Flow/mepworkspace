/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createFeatureSelector, createSelector, createReducer, on, Action } from '@ngrx/store';

import * as SharedActions from './shared-state.actions';
import { IUser } from '@hcworkspace/teklamep/shared/user-info';
import { IdentifyService } from '@hcworkspace/teklamep/shared/gainsight';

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
export const getUserInfoState = createFeatureSelector<UserInfoState>('userInfo');

/**
 * Initial user info state
 */
export const initialUserInfoState: UserInfoState = {
  user: undefined,
};

/**
 * user info reducer
 */
const userInfoReducers = createReducer(
  initialUserInfoState,
  on(SharedActions.loadUserInfoSuccess, (state, { userDetails }) => ({
    ...state,
    user: userDetails,
  })),
  on(SharedActions.loadUserInfoFail, (state) => ({
    ...state,
    user: IdentifyService.userFields,
  }))
);

/**
 * Reducers user info
 * @param state state
 * @param action action
 */
export function reducerUserInfo(state: UserInfoState | undefined, action: Action): UserInfoState {
  return userInfoReducers(state, action);
}

/**
 * User details selector
 */
export const getUserDetails = createSelector(getUserInfoState, (state: UserInfoState) => state.user);

// -------------------------------ERROR--------------------------------------------

/**
 * error state feature selector
 */
export const getErrorState = createFeatureSelector<ErrorState>('Error');

/**
 * error state interface
 */
export interface ErrorState {
  error: any;
  warning: { name: string; type: string };
}

/**
 * initial error state
 */
export const initialErrorState: ErrorState = {
  error: undefined,
  warning: undefined,
};

/**
 * error reducer
 */
const errorsReducer = createReducer(
  initialErrorState,
  on(SharedActions.reset, (state):ErrorState => initialErrorState), 
  on(
    SharedActions.displayError,
    (state, { newError }): ErrorState => ({
      ...state,
      error: newError,
    })
  ),
  on(
    SharedActions.displayWarning,
    (state, { newWarning }): ErrorState => ({
      ...state,
      warning: newWarning,
    })
  )
);

/**
 * Reduces errors
 * @param state state
 * @param action action
 */
export function reducerErrors(state: ErrorState | undefined, action: Action): ErrorState {
  return errorsReducer(state, action);
}

/**
 * error selector
 */
export const getError = createSelector(getErrorState, (state: ErrorState) => state.error);

/**
 * warning selector
 */
export const getWarning = createSelector(getErrorState, (state: ErrorState) => state.warning);
