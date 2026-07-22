import { UserProfile } from '../../models/user-profile.model';
import { LoginOrchestrationState } from './login-orchestration.reducer';
import { loginOrchestrationQuery } from './login-orchestration.selector';

describe('LoginOrchestrationSelectors', () => {
  let storeState: {
    userContext: LoginOrchestrationState;
  };

  let mockUserProfile = {
    userId: 1,
    emailAddress: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    userRoleTypes: ['Admin'],
  } as UserProfile;

  beforeEach(() => {
    storeState = {
      userContext: <any>{
        userProfile: undefined,
      },
    };
  });

  describe('getUserProfile()', () => {
    it('should return the userProfile object from store', () => {
      storeState.userContext.userProfile = mockUserProfile;

      const result = loginOrchestrationQuery.getUserProfile(storeState);
      expect(result).toEqual(mockUserProfile);
    });

    [undefined, null].forEach((value) => {
      it(`should return ${value} if userProfile is ${value} in store`, () => {
        storeState.userContext.userProfile = value;

        const result = loginOrchestrationQuery.getUserProfile(storeState);
        expect(result).toEqual(value);
      });
    });
  });
});
