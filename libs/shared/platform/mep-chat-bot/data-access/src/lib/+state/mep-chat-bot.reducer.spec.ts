import { SessionToken } from '../models/session-token.model';
import {
  ClearSession,
  ClearToken,
  DeleteSessionError,
  SessionAcquired,
  SessionDeleted,
  SetToken,
  TokenRefreshFailed,
  TokenRefreshSuccess,
} from './mep-authenticate.actions';
import { mepAuthenticateInitialState, mepAuthenticateReducer, MepAuthenticateState } from './mep-authenticate.reducer';

describe('MepAuthenticateReducer', () => {
  class FakeToken implements SessionToken {
    uuid: string;
    expires: string;
    accessToken: string;
    idToken: string;
    name: string;
    email: string;
    roles: string[];
    jwt: string;
  }

  class FakeState implements MepAuthenticateState {
    token: SessionToken;
    accessToken: string;
    authenticated: boolean;
    sessionAcquired: boolean;
    mcaaAuthDetails: null;
    accessTokenExpiration: null;
  }

  beforeEach(() => {});

  describe('valid auth actions', () => {
    describe('default', () => {
      it('should return init state', () => {
        const action = {} as any;
        const newState = mepAuthenticateReducer(undefined, action);

        expect(newState).toEqual(mepAuthenticateInitialState);
      });
    });

    it('should set the refreshed token', () => {
      const initial = mepAuthenticateInitialState;
      const refreshedToken = new FakeToken();
      refreshedToken.name = 'refreshed-token';
      const refreshTokenAction = new TokenRefreshSuccess({ refreshedToken: refreshedToken, expiredToken: undefined });

      const result = mepAuthenticateReducer(initial, refreshTokenAction);
      expect(result.token).toEqual(refreshedToken);
    });

    it('should clear the authenticated flag on refresh token failure', () => {
      const initial = mepAuthenticateInitialState;
      initial.authenticated = true;
      const sessionToken = new FakeToken();
      sessionToken.name = 'refreshed-token';
      const refreshTokenAction = new TokenRefreshFailed(sessionToken);

      const result = mepAuthenticateReducer(initial, refreshTokenAction);
      expect(result.authenticated).toBeFalsy();
    });

    it('should clear the authenticated flag on DeleteSessionError', () => {
      const initial = mepAuthenticateInitialState;
      initial.authenticated = true;
      const refreshTokenAction = new DeleteSessionError();

      const result = mepAuthenticateReducer(initial, refreshTokenAction);

      expect(result.authenticated).toBeFalsy();
    });

    it('should clear the authenticated flag on SessionDeleted', () => {
      const initial = mepAuthenticateInitialState;
      initial.authenticated = true;
      const refreshTokenAction = new SessionDeleted();

      const result = mepAuthenticateReducer(initial, refreshTokenAction);

      expect(result.authenticated).toBeFalsy();
    });

    it('should set the authenticated flag true', () => {
      const initial = mepAuthenticateInitialState;
      const setToken = new SetToken(new FakeToken());

      const result = mepAuthenticateReducer(initial, setToken);
      expect(result.authenticated).toBe(true);
    });

    it('should reset state', () => {
      const fake = new FakeState();
      fake.accessToken = 'boo';
      fake.authenticated = true;

      const clearToken = new ClearToken();

      const result = mepAuthenticateReducer(fake, clearToken);
      expect(result).toEqual(mepAuthenticateInitialState);
    });

    it('should acquire token', () => {
      const fake = new FakeState();
      fake.accessToken = 'boo';
      fake.authenticated = true;
      fake.sessionAcquired = false;

      const action = new SessionAcquired();

      const result = mepAuthenticateReducer(fake, action);
      expect(result.sessionAcquired).toEqual(true);
    });

    it('should acquire token', () => {
      const fake = new FakeState();
      fake.accessToken = 'boo';
      fake.authenticated = true;
      fake.sessionAcquired = true;

      const action = new ClearSession();

      const result = mepAuthenticateReducer(fake, action);
      expect(result.sessionAcquired).toEqual(false);
    });
  });
});
