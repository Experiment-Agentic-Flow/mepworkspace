import { AuthState } from "./reducers/auth.reducer";
import { authQuery } from "./auth.selectors";
import { SessionToken } from "../../authenticate/model/sessionToken.model";

describe('Auth Selectors', () => {
  let storeState: {
    auth: AuthState
  };

  beforeEach(() => {

    storeState = {
      auth: <any>{
        accessToken: '',
        authenticated: false,
        token: undefined
      }
    };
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
    })
  })

});
