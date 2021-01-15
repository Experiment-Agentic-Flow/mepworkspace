import { authQuery } from "./auth.selectors";
import { AuthState, SessionToken } from "@hcworkspace/data-models/estimate-models";

describe('Auth Selectors', () => {
  let storeState: {
    auth: AuthState
  };

  beforeEach(() => {
    storeState = {
      auth: <any>{
        accessToken: '',
        authenticated: false,
        token: undefined,
        mcaaAuthDetails: undefined
      }
    }
  });

  describe('getAuthenticated()', () => {
    it('should return the authenticated flag', () => {
      storeState.auth.authenticated = true;

      const result = authQuery.getAuthenticated(storeState);
      expect(result).toEqual(true);
    })
    it('should return false if authState is null', () => {
      storeState.auth = null;

      const result = authQuery.getAuthenticated(storeState);
      expect(result).toEqual(false);
    })
  })

  describe('getSessionToken()', () => {

    it('should return the session token', () => {
      storeState.auth.token = <SessionToken>{ uuid: 'id', expires: null, accessToken: null, idToken: null, name: null, email: null, roles: null, jwt: null };

      const result = authQuery.getSessionToken(storeState);
      expect(result).toEqual({ uuid: 'id', expires: null, accessToken: null, idToken: null, name: null, email: null, roles: null, jwt: null });
    })

    it('should return null if authState is null', () => {
      storeState.auth = null;

      const result = authQuery.getSessionToken(storeState);
      expect(result).toEqual(null);
    })
  });

  describe('getUserId', () => {
    it('should return the UserId ', () => {
      storeState.auth.token = <SessionToken>{ uuid: 'id', expires: null, accessToken: null, idToken: null, name: null, email: null, roles: null, jwt: null }

      const result = authQuery.getUserId(storeState);
      expect(result).toEqual('id');
    })

    it('should return undefined if authState is null', () => {
      storeState.auth = null;

      const result = authQuery.getUserId(storeState);
      expect(result).toEqual(undefined);
    })
  })
  
  describe('sessionAcquired', () => {
    it('should return the sessionAquired state ', () => {
      storeState.auth.sessionAcquired = true;

      const result = authQuery.sessionAcquired(storeState);
      expect(result).toEqual(true);
    })
  })

  describe('getAccessToken', () => {
    it('should return the AccessToken ', () => {
      storeState.auth.token = <SessionToken>{ uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: null, email: null, roles: null, jwt: null }

      const result = authQuery.getAccessToken(storeState);
      expect(result).toEqual('token');
    })

    it('should return undefined if authState is null', () => {
      storeState.auth = null;

      const result = authQuery.getAccessToken(storeState);
      expect(result).toEqual(undefined);
    })
  })


  describe('isTrimbleAdmin', () => {
    it('should return true if the token has the trimble admin role ', () => {
      storeState.auth.token = <SessionToken>{ uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: null, email: null, roles: ['theron-admin'], jwt: null }

      const result = authQuery.isTrimbleAdmin(storeState);
      expect(result).toEqual(true);
    });

    it('should return false if the token doesnt have the trimble admin role ', () => {
      storeState.auth.token = <SessionToken>{ uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: null, email: null, roles: [], jwt: null }

      const result = authQuery.isTrimbleAdmin(storeState);
      expect(result).toEqual(false);
    });

    it('should return false if roles is null ', () => {
      storeState.auth.token = <SessionToken>{ uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: null, email: null, roles: null, jwt: null }

      const result = authQuery.isTrimbleAdmin(storeState);
      expect(result).toEqual(false);
    });

  });

  describe('isLogRocketEnabled', () => {
    it('should return false if the token has the BannedFromLogRocket role', () => {
      storeState.auth.token = <SessionToken>{ uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: null, email: null, roles: ['BannedFromLogRocket'], jwt: null }

      const result = authQuery.isLogRocketEnabled(storeState);
      expect(result).toEqual(false);
    });

    it('should return true if the token doesnt have the BannedFromLogRocket role ', () => {
      storeState.auth.token = <SessionToken>{ uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: null, email: null, roles: [], jwt: null }

      const result = authQuery.isLogRocketEnabled(storeState);
      expect(result).toEqual(true);
    });

    it('should return true if roles is null ', () => {
      storeState.auth.token = <SessionToken>{ uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: null, email: null, roles: null, jwt: null }

      const result = authQuery.isLogRocketEnabled(storeState);
      expect(result).toEqual(true);
    });

  });

  describe('validAuthentication ', () => {
    it('should return true for a valid auth', () => {
      storeState.auth.authenticated = true;
      storeState.auth.token = <SessionToken>{ uuid: 'id', expires: "2199, 1, 1", accessToken: 'token', idToken: null, name: null, email: null, roles: null, jwt: null }

      const result = authQuery.validAuthentication(storeState);
      expect(result).toBe(true);
    });

    it('should return false for an expired auth', () => {
      storeState.auth.authenticated = true;
      storeState.auth.token = <SessionToken>{ uuid: 'id', expires: "1990, 1, 1", accessToken: 'token', idToken: null, name: null, email: null, roles: null, jwt: null }

      const result = authQuery.validAuthentication(storeState);
      expect(result).toBe(false);
    });

    it('should return false if not authed', () => {
      storeState.auth.authenticated = false;
      storeState.auth.token = <SessionToken>{ uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: null, email: null, roles: null, jwt: null }
      const result = authQuery.validAuthentication(storeState);
      expect(result).toBe(false);

    })

  });
  describe('getUserName', () => {

    it('should return the name value from the session token', () => {
      storeState.auth.token = <SessionToken>{ uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: 'test name', email: null, roles: null, jwt: null }

      const result = authQuery.getUserName(storeState);
      expect(result).toEqual("test name");
    });

    it('should return null if the session token is null', () => {   
      storeState.auth.token = null

      const result = authQuery.getUserName(storeState);
      expect(result).toEqual(null);
    });
  });

  describe('getUserEmail ', () => {

    it('should return the email value from the session token', () => {
      storeState.auth.authenticated = true;
      storeState.auth.token = <SessionToken>{ uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: 'nmae', email: 'test@email.com', roles: null, jwt: null }

      const result = authQuery.getUserEmail(storeState);
      expect(result).toEqual("test@email.com");
    })

    it('should return null if the session token is null', () => {   
      storeState.auth.token = null

      const result = authQuery.getUserEmail(storeState);
      expect(result).toEqual(null);
    });
  })
});
