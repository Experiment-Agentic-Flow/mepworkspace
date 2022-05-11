import { createFeatureSelector, createSelector } from "@ngrx/store";
import { AuthState } from "../../models/authstate.model";
import { SessionToken } from "../../models/sessionToken.model";
import { AUTH_FEATURE_KEY } from './reducers/auth.reducer';

const getAuthState = createFeatureSelector<AuthState>(AUTH_FEATURE_KEY);

const getAuthenticated = createSelector(
    getAuthState,
    (state: AuthState) => state ? state.authenticated : false
);

const getSessionToken = createSelector(
    getAuthState,
    (state: AuthState) => state ? state.token : null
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
    (token: SessionToken) => token ? token.accessToken : undefined
)

const isTrimbleAdmin = createSelector(
    getSessionToken,
    (token: SessionToken) => token && token.roles.findIndex(x => x === 'theron-admin') !== -1 ? true : false
)

const isLogRocketEnabled = createSelector(
    getSessionToken,
    (token: SessionToken) => token && token.roles.findIndex(x => x === 'BannedFromLogRocket') !== -1 ? false : true
)

const expiration = createSelector(
    getAuthState,
    (state: AuthState) => state ? state.accessTokenExpiration : null
);

const validAuthentication = createSelector(
    getAuthenticated,
    expiration,
    (auth: boolean, expires: Date) => {
        if (!auth || !expires) {
            return false;
        }
        const now = new Date();
        if (expires < now) {
            console.log('Token has expired. Expires date ' + expires + '< now date ' + now);
            return false;
        }
        else {
            return true;
        }
    }
)

const getUserName = createSelector(
    getSessionToken,
    (token: SessionToken) => token ? token.name : null
);

const getUserEmail = createSelector(
    getSessionToken,
    (token: SessionToken) => token ? token.email : null
);

export const authQuery = {
    getAuthenticated,
    getSessionToken,
    getUserId,
    getAccessToken,
    isTrimbleAdmin,
    sessionAcquired,
    expiration,
    validAuthentication,
    getUserName,
    getUserEmail,
    isLogRocketEnabled
}
