import { AuthState } from "./reducers/auth.reducer";
import { authQuery } from "./auth.selectors";
import { SessionToken } from "@hcworkspace/persist";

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
        selectedCustomer: null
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

});
