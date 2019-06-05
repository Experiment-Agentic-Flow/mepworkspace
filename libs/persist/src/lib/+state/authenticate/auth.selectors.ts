import { createFeatureSelector, createSelector } from "@ngrx/store";
import { AuthState } from "./reducers/auth.reducer";
import { SessionToken } from "../../authenticate/model/sessionToken.model";

const getAuthState = createFeatureSelector<AuthState>('auth');

const getAuthenticated = createSelector(
    getAuthState,
    (state: AuthState) => state ? state.authenticated : false
);

const getSessionToken = createSelector(
    getAuthState,
    (state: AuthState) => state ? state.token : undefined
);

const getUserId = createSelector(
    getSessionToken,
    (token: SessionToken) => token ? token.uuid : undefined
);
const sessionAcquired = createSelector(
    getAuthState,
    (state: AuthState) => state.sessionAcquired
)

const getAccessToken = createSelector(
    getSessionToken,
    (token: SessionToken) => token ? token.accessToken: undefined
)

const isTrimbleAdmin = createSelector(
    getSessionToken,
    (token: SessionToken) => token  && token.roles.findIndex( x => x === 'theron-admin') !== -1 ? true : false

)

export const authQuery = {
    getAuthenticated,
    getSessionToken,
    getUserId,
    getAccessToken,
    isTrimbleAdmin,
    sessionAcquired
}