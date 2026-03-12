import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UsersState, USERS_FEATURE_KEY } from './users.reducer';

const getUsersState = createFeatureSelector<UsersState>(USERS_FEATURE_KEY);
const getUsers = createSelector(getUsersState, (state) => state.users);
const getLoading = createSelector(getUsersState, (state) => state.loading);
const getError = createSelector(getUsersState, (state) => state.error);
export const usersQuery = {
  getUsers,
  getLoading,
  getError,
};
