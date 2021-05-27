import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SessionToken } from '../models/session-token.model';
import { MepAuthenticateState, MEP_AUTHENTICATE_FEATURE_KEY } from './mep-authenticate.reducer';

const getMepAuthenticateState = createFeatureSelector<MepAuthenticateState>(MEP_AUTHENTICATE_FEATURE_KEY);

const getAuthenticated = createSelector(getMepAuthenticateState, (state: MepAuthenticateState) =>
  state ? state.authenticated : false
);

const getSessionToken = createSelector(getMepAuthenticateState, (state: MepAuthenticateState) =>
  state ? state.token : null
);

const getCanLogout = createSelector(getSessionToken, (token: SessionToken) => Boolean(token?.idToken));

const getUserId = createSelector(getSessionToken, (token: SessionToken) => (token ? token.uuid : undefined));

const sessionAcquired = createSelector(getMepAuthenticateState, (state: MepAuthenticateState) => state.sessionAcquired);

const getAccessToken = createSelector(getSessionToken, (token: SessionToken) =>
  token ? token.accessToken : undefined
);

const isTrimbleAdmin = createSelector(getSessionToken, (token: SessionToken) =>
  token && token.roles && token.roles.findIndex((x) => x === 'theron-admin') !== -1 ? true : false
);

const isLogRocketEnabled = createSelector(getSessionToken, (token: SessionToken) =>
  token && token.roles && token.roles.findIndex((x) => x === 'BannedFromLogRocket') !== -1 ? false : true
);

const expiration = createSelector(getSessionToken, (token: SessionToken) =>
  token && token.expires ? new Date(token.expires) : null
);

const validAuthentication = createSelector(getAuthenticated, expiration, (auth: boolean, expires: Date) => {
  if (!auth || !expires) {
    return false;
  }
  const now = new Date();
  if (expires < now) {
    console.log('Token has expired. Expires date ' + expires + '< now date ' + now);
    return false;
  } else {
    return true;
  }
});

const getUserName = createSelector(getSessionToken, (token: SessionToken) => (token ? token.name : null));

const getUserEmail = createSelector(getSessionToken, (token: SessionToken) => (token ? token.email : null));

export const mepAuthenticateQuery = {
  getAuthenticated,
  getCanLogout,
  getSessionToken,
  getUserId,
  getAccessToken,
  isTrimbleAdmin,
  sessionAcquired,
  expiration,
  validAuthentication,
  getUserName,
  getUserEmail,
  isLogRocketEnabled,
};
