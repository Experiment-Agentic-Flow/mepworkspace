import { createFeatureSelector, createSelector } from "@ngrx/store";
import { AuthState } from "./reducers/auth.reducer";

const getAuthState = createFeatureSelector<AuthState>('auth');

const getAuthenticated = createSelector(
    getAuthState,
    (state: AuthState) => state ? state.authenticated : false
);

const getSessionToken = createSelector(
    getAuthState,
    (state: AuthState) => state ? state.token : undefined
);

export const authQuery = {
    getAuthenticated,
    getSessionToken
}