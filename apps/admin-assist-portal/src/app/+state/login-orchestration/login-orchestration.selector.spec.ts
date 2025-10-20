import { UserProfile } from "../../models/user-profile.model";
import { LoginOrchestrationState } from "./login-orchestration.reducer";
import { loginOrchestrationQuery } from "./login-orchestration.selector";

describe('LoginOrchestrationSelectors', () => {
  let storeState: {
    login: LoginOrchestrationState;
  };

  let mockUserProfile = {
    userId: 1,
    emailAddress: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    userRoleTypes: ['Admin']
  } as UserProfile;

  beforeEach(() => {
    storeState = {
      login: <any> {
        userProfile: undefined
      }
    };
  });

  describe('getUserProfile()', () => {
    it('should return the userProfile object from store', () => {
      storeState.login.userProfile = mockUserProfile;

      const result = loginOrchestrationQuery.getUserProfile(storeState);
      expect(result).toEqual(mockUserProfile);
    });

    it('should return undefined if userProfile is undefined in store', () => {
      storeState.login.userProfile = undefined;

      const result = loginOrchestrationQuery.getUserProfile(storeState);
      expect(result).toEqual(undefined);
    });

    it('should return undefined if userProfile is null in store', () => {
      storeState.login.userProfile = null;

      const result = loginOrchestrationQuery.getUserProfile(storeState);
      expect(result).toEqual(null);
    });
  });
});