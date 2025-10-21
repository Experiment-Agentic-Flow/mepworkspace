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
        userProfile: undefined,
        isInternalUser: false
      }
    };
  });

  describe('getUserProfile()', () => {
    it('should return the userProfile object from store', () => {
      storeState.login.userProfile = mockUserProfile;

      const result = loginOrchestrationQuery.getUserProfile(storeState);
      expect(result).toEqual(mockUserProfile);
    });

    [true, false].forEach((isInternal) => {
      it(`should return isInternalUser as ${isInternal} from store`, () => {
        storeState.login.isInternalUser = isInternal;

        const result = loginOrchestrationQuery.getIsInternalUser(storeState);
        expect(result).toEqual(isInternal);
      });
    });

    [undefined, null].forEach((value) => {
      it(`should return ${value} if userProfile is ${value} in store`, () => {
        storeState.login.userProfile = value;

        const result = loginOrchestrationQuery.getUserProfile(storeState);
        expect(result).toEqual(value);
      });
    });
  });
})