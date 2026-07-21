import * as LoginOrchestrationActions from './login-orchestration.actions';

describe('Login Orchestration Actions', () => {
  it('should return load user profile action', () => {
    const action = new LoginOrchestrationActions.LoadUserProfile();
    expect(action.type).toEqual('[Login Orchestration] Load User Profile');
  });

  it('should return load user profile success action', () => {
    const action = new LoginOrchestrationActions.LoadUserProfileSuccess(undefined);
    expect(action.type).toEqual('[Login Orchestration] Load User Profile Success');
  });

  it('should return load user profile failure action', () => {
    const action = new LoginOrchestrationActions.LoadUserProfileFailure(undefined);
    expect(action.type).toEqual('[Login Orchestration] Load User Profile Failure');
  });
});
