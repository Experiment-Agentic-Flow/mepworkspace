import { SessionToken } from '../models/session-token.model';
import { MepAuthenticateState } from './mep-authenticate.reducer';
import { mepAuthenticateQuery } from './mep-authenticate.selectors';

describe('MepAuthenticateSelectors', () => {
  let storeState: {
    mepauthenticate: MepAuthenticateState;
  };

  beforeEach(() => {
    storeState = {
      mepauthenticate: <any>{
        accessToken: '',
        authenticated: false,
        token: undefined,
        mcaaAuthDetails: undefined,
      },
    };
  });

  describe('getAuthenticated()', () => {
    it('should return the authenticated flag', () => {
      storeState.mepauthenticate.authenticated = true;

      const result = mepAuthenticateQuery.getAuthenticated(storeState);
      expect(result).toEqual(true);
    });
    it('should return false if authState is null', () => {
      storeState.mepauthenticate = null;

      const result = mepAuthenticateQuery.getAuthenticated(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getCanLogout()', () => {
    it('should return true if token.idToken is defined', () => {
      storeState.mepauthenticate.token = {
        idToken: 'testIdToken',
      } as SessionToken;

      const result = mepAuthenticateQuery.getCanLogout(storeState);
      expect(result).toEqual(true);
    });

    it('should return false if token.idToken is not defined', () => {
      storeState.mepauthenticate.token = {
        idToken: undefined,
      } as SessionToken;

      const result = mepAuthenticateQuery.getCanLogout(storeState);
      expect(result).toEqual(false);
    });

    it('should return false if token is not defined', () => {
      storeState.mepauthenticate.token = undefined;

      const result = mepAuthenticateQuery.getCanLogout(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getSessionToken()', () => {
    it('should return the session token', () => {
      storeState.mepauthenticate.token = <SessionToken>{
        uuid: 'id',
        expires: null,
        accessToken: null,
        idToken: null,
        name: null,
        email: null,
        roles: null,
        jwt: null,
      };

      const result = mepAuthenticateQuery.getSessionToken(storeState);
      expect(result).toEqual({
        uuid: 'id',
        expires: null,
        accessToken: null,
        idToken: null,
        name: null,
        email: null,
        roles: null,
        jwt: null,
      });
    });

    it('should return null if authState is null', () => {
      storeState.mepauthenticate = null;

      const result = mepAuthenticateQuery.getSessionToken(storeState);
      expect(result).toEqual(null);
    });
  });

  describe('getUserId', () => {
    it('should return the UserId ', () => {
      storeState.mepauthenticate.token = <SessionToken>{
        uuid: 'id',
        expires: null,
        accessToken: null,
        idToken: null,
        name: null,
        email: null,
        roles: null,
        jwt: null,
      };

      const result = mepAuthenticateQuery.getUserId(storeState);
      expect(result).toEqual('id');
    });

    it('should return undefined if authState is null', () => {
      storeState.mepauthenticate = null;

      const result = mepAuthenticateQuery.getUserId(storeState);
      expect(result).toEqual(undefined);
    });
  });

  describe('sessionAcquired', () => {
    it('should return the sessionAquired state ', () => {
      storeState.mepauthenticate.sessionAcquired = true;

      const result = mepAuthenticateQuery.sessionAcquired(storeState);
      expect(result).toEqual(true);
    });
  });

  describe('getAccessToken', () => {
    it('should return the AccessToken ', () => {
      storeState.mepauthenticate.token = <SessionToken>{
        uuid: 'id',
        expires: null,
        accessToken: 'token',
        idToken: null,
        name: null,
        email: null,
        roles: null,
        jwt: null,
      };

      const result = mepAuthenticateQuery.getAccessToken(storeState);
      expect(result).toEqual('token');
    });

    it('should return undefined if authState is null', () => {
      storeState.mepauthenticate = null;

      const result = mepAuthenticateQuery.getAccessToken(storeState);
      expect(result).toEqual(undefined);
    });
  });

  describe('isTrimbleAdmin', () => {
    it('should return true if the token has the trimble admin role ', () => {
      storeState.mepauthenticate.token = <SessionToken>{
        uuid: 'id',
        expires: null,
        accessToken: 'token',
        idToken: null,
        name: null,
        email: null,
        roles: ['theron-admin'],
        jwt: null,
      };

      const result = mepAuthenticateQuery.isTrimbleAdmin(storeState);
      expect(result).toEqual(true);
    });

    it('should return false if the token doesnt have the trimble admin role ', () => {
      storeState.mepauthenticate.token = <SessionToken>{
        uuid: 'id',
        expires: null,
        accessToken: 'token',
        idToken: null,
        name: null,
        email: null,
        roles: [],
        jwt: null,
      };

      const result = mepAuthenticateQuery.isTrimbleAdmin(storeState);
      expect(result).toEqual(false);
    });

    it('should return false if roles is null ', () => {
      storeState.mepauthenticate.token = <SessionToken>{
        uuid: 'id',
        expires: null,
        accessToken: 'token',
        idToken: null,
        name: null,
        email: null,
        roles: null,
        jwt: null,
      };

      const result = mepAuthenticateQuery.isTrimbleAdmin(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('isLogRocketEnabled', () => {
    it('should return false if the token has the BannedFromLogRocket role', () => {
      storeState.mepauthenticate.token = <SessionToken>{
        uuid: 'id',
        expires: null,
        accessToken: 'token',
        idToken: null,
        name: null,
        email: null,
        roles: ['BannedFromLogRocket'],
        jwt: null,
      };

      const result = mepAuthenticateQuery.isLogRocketEnabled(storeState);
      expect(result).toEqual(false);
    });

    it('should return true if the token doesnt have the BannedFromLogRocket role ', () => {
      storeState.mepauthenticate.token = <SessionToken>{
        uuid: 'id',
        expires: null,
        accessToken: 'token',
        idToken: null,
        name: null,
        email: null,
        roles: [],
        jwt: null,
      };

      const result = mepAuthenticateQuery.isLogRocketEnabled(storeState);
      expect(result).toEqual(true);
    });

    it('should return true if roles is null ', () => {
      storeState.mepauthenticate.token = <SessionToken>{
        uuid: 'id',
        expires: null,
        accessToken: 'token',
        idToken: null,
        name: null,
        email: null,
        roles: null,
        jwt: null,
      };

      const result = mepAuthenticateQuery.isLogRocketEnabled(storeState);
      expect(result).toEqual(true);
    });
  });

  describe('validAuthentication ', () => {
    it('should return true for a valid auth', () => {
      storeState.mepauthenticate.authenticated = true;
      storeState.mepauthenticate.token = <SessionToken>{
        uuid: 'id',
        expires: '2199, 1, 1',
        accessToken: 'token',
        idToken: null,
        name: null,
        email: null,
        roles: null,
        jwt: null,
      };

      const result = mepAuthenticateQuery.validAuthentication(storeState);
      expect(result).toBe(true);
    });

    it('should return false for an expired auth', () => {
      storeState.mepauthenticate.authenticated = true;
      storeState.mepauthenticate.token = <SessionToken>{
        uuid: 'id',
        expires: '1990, 1, 1',
        accessToken: 'token',
        idToken: null,
        name: null,
        email: null,
        roles: null,
        jwt: null,
      };

      const result = mepAuthenticateQuery.validAuthentication(storeState);
      expect(result).toBe(false);
    });

    it('should return false if not authed', () => {
      storeState.mepauthenticate.authenticated = false;
      storeState.mepauthenticate.token = <SessionToken>{
        uuid: 'id',
        expires: null,
        accessToken: 'token',
        idToken: null,
        name: null,
        email: null,
        roles: null,
        jwt: null,
      };
      const result = mepAuthenticateQuery.validAuthentication(storeState);
      expect(result).toBe(false);
    });
  });
  describe('getUserName', () => {
    it('should return the name value from the session token', () => {
      storeState.mepauthenticate.token = <SessionToken>{
        uuid: 'id',
        expires: null,
        accessToken: 'token',
        idToken: null,
        name: 'test name',
        email: null,
        roles: null,
        jwt: null,
      };

      const result = mepAuthenticateQuery.getUserName(storeState);
      expect(result).toEqual('test name');
    });

    it('should return null if the session token is null', () => {
      storeState.mepauthenticate.token = null;

      const result = mepAuthenticateQuery.getUserName(storeState);
      expect(result).toEqual(null);
    });
  });

  describe('getUserEmail ', () => {
    it('should return the email value from the session token', () => {
      storeState.mepauthenticate.authenticated = true;
      storeState.mepauthenticate.token = <SessionToken>{
        uuid: 'id',
        expires: null,
        accessToken: 'token',
        idToken: null,
        name: 'nmae',
        email: 'test@email.com',
        roles: null,
        jwt: null,
      };

      const result = mepAuthenticateQuery.getUserEmail(storeState);
      expect(result).toEqual('test@email.com');
    });

    it('should return null if the session token is null', () => {
      storeState.mepauthenticate.token = null;

      const result = mepAuthenticateQuery.getUserEmail(storeState);
      expect(result).toEqual(null);
    });
  });
});
