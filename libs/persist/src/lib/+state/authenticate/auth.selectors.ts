import { createFeatureSelector, createSelector } from "@ngrx/store";
import { AuthState, initialState } from "./reducers/auth.reducer";
import { SessionToken } from "../../authenticate/model/sessionToken.model";

const getAuthState = createFeatureSelector<AuthState>('auth');

const getAuthenticated = createSelector(
    getAuthState,
    (state: AuthState) => state ? state.authenticated : false
);

const getSessionToken = createSelector(
    getAuthState,
    (state: AuthState) => state ? state.token : null
);

const getMcaaAuthDetails = createSelector(
    getAuthState,
    (state: AuthState) => state ? (state.mcaaAuthDetails ? state.mcaaAuthDetails : initialState.mcaaAuthDetails ) : null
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

const isLogRocketEnabled = createSelector(
    getSessionToken,
    (token: SessionToken) => token  && token.roles.findIndex( x => x === 'rocketeer') !== -1 ? true : false
)

const expiration = createSelector(
    getSessionToken,
    (token: SessionToken) => token ? token.expires: null
);

const validAuthentication = createSelector(
    getAuthenticated,
    expiration,
    (auth: boolean, expires: string) => {
        if (!auth || !expires) {
            return false;
        }
        const expDate = new Date(expires);
        const now = new Date();
        if (expDate < now) {
            return false;
        }
        if (auth) {
            return true
        }
        else {
            return false;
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
    getMcaaAuthDetails,
    isLogRocketEnabled
}