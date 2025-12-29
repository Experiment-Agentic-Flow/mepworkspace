import { createReducer, on } from '@ngrx/store';
import { User } from './users.models';
import * as UsersActions from './users.actions';

export const USERS_FEATURE_KEY = 'usersDataAccess';

export interface UsersState {
  users: User[];
  loading: boolean;
  error: any;
}

export const initialState: UsersState = {
  users: [],
  loading: false,
  error: null,
};

export const usersReducer = createReducer(
  initialState,
  on(UsersActions.getUsers, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(UsersActions.getUsersSuccess, (state, { users }) => ({
    ...state,
    users,
    loading: false,
    error: null,
  })),
  on(UsersActions.getUsersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  }))
);
