import { AuthState } from "./reducers/auth.reducer";
import { authQuery } from "./auth.selectors";
import { SessionToken } from "@hcworkspace/mepauthenticate";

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
      expect(result).toBeTruthy();
    })
  })

  describe('getSessionToken()', () => {

    it('should return the session token', () => {
      storeState.auth.token = <SessionToken>{ uuid: 'id', expires: null, accessToken: null, idToken: null, name: null, email: null, roles: null, jwt:  null };

      const result = authQuery.getSessionToken(storeState);
      expect(result).toEqual({ uuid: 'id', expires: null, accessToken: null, idToken: null, name: null, email: null, roles: null, jwt:  null });
    })
  });

  describe('getUserId', () => {
    it('should return the UserId ', () => {
      storeState.auth.token = <SessionToken> { uuid: 'id', expires: null, accessToken: null, idToken: null, name: null, email: null, roles: null, jwt:  null }

      const result = authQuery.getUserId(storeState);
      expect(result).toEqual('id');
    })
  })

  describe('getAccessToken', () => {
    it('should return the AccessToken ', () => {
      storeState.auth.token = <SessionToken> { uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: null, email: null, roles: null, jwt:  null }

      const result = authQuery.getAccessToken(storeState);
      expect(result).toEqual('token');
    })
  })

  describe('isTrimbleAdmin', () => {
    it('should return the Trimble Admin ', () => {
      storeState.auth.token = <SessionToken> { uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: null, email: null, roles: ['theron-admin'], jwt:  null }

      const result = authQuery.isTrimbleAdmin(storeState);
      expect(result).toBeTruthy();
    });

    it('should return true for a valid auth', () => {
      const now = new Date();
      const expiration = now.setTime( now.getTime() + (14 * 60 * 60 * 1000  ) );  // TID access tokens live for 14 hours
      const xpDate = new Date(expiration);

      storeState.auth.authenticated = true;
      storeState.auth.accessTokenExpiration = xpDate;
      storeState.auth.token = <SessionToken> { uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: null, email: null, roles: null, jwt:  null }
      storeState.auth.token.expires = "2199, 1, 1";
      
      const result = authQuery.validAuthentication(storeState);
      expect(result).toBe(true);
    });

    it('should return false for an expired auth', () => {
      const now = new Date();
      const expiration = now.setTime( now.getTime() - (1 * 60 * 60 * 1000  ) );  // TID access tokens live for 14 hours
      const xpDate = new Date(expiration);

      storeState.auth.authenticated = true;
      storeState.auth.token = <SessionToken> { uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: null, email: null, roles: null, jwt:  null }
      storeState.auth.accessTokenExpiration = xpDate;
      storeState.auth.token.expires = "1990, 1, 1";
      
      const result = authQuery.validAuthentication(storeState);
      expect(result).toBe(false);
    });

    it('should return false if not authed', () => {
      storeState.auth.authenticated = false;
      storeState.auth.token = <SessionToken> { uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: null, email: null, roles: null, jwt:  null }
      storeState.auth.accessTokenExpiration = null;
      const result = authQuery.validAuthentication(storeState);
      expect(result).toBe(false);

    })

    it('should be truthy for user name', () => {
      storeState.auth.authenticated = true;
      storeState.auth.token = <SessionToken> { uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: 'nmae', email: null, roles: null, jwt:  null }

      const result = authQuery.getUserName(storeState);
      expect(result).toBeTruthy();
    });

    it('should be truthy for user email', () => {
      storeState.auth.authenticated = true;
      storeState.auth.token = <SessionToken> { uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: 'nmae', email: 'email', roles: null, jwt:  null }

      const result = authQuery.getUserEmail(storeState);
      expect(result).toBeTruthy();
    })

  })

  describe('MCAA Auth Details', () => {

    it('should return MCAA auth details', () => {

      storeState.auth.mcaaAuthDetails =<any> {
        authKey: 'key'
      }
    
      const result = authQuery.getMcaaAuthDetails(storeState);
      expect(result).toEqual(<any>{
          authKey: 'key'
        }
      );
    });
  });

});
