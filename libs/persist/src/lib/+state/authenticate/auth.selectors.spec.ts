import { AuthState } from "./reducers/auth.reducer";
import { authQuery } from "./auth.selectors";

describe('Auth Selectors', () => {
  let storeState: {
    auth: AuthState
  };

  beforeEach(() => {

    storeState = {
      auth: {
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
      storeState.auth.token = <any>{ uuid: 'id' };

      const result = authQuery.getSessionToken(storeState);
      // expect(result).toEqual({ uuid: 'id' });
    })
  });

});