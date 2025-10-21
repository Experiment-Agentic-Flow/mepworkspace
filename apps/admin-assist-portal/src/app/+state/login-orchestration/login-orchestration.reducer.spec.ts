import { UserProfile } from "../../models/user-profile.model";
import { LoadUserProfileFailure, LoadUserProfileSuccess } from "./login-orchestration.actions";
import { loginOrchestrationInitialState, loginOrchestrationReducer, LoginOrchestrationState } from "./login-orchestration.reducer";

describe('LoginOrchestrationReducer', () => {
  let mockUserProfile = {
    userId: 1,
    emailAddress: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    userRoleTypes: ['Admin']
  } as UserProfile;

  class FakeState implements LoginOrchestrationState {
    isInternalUser: boolean;
    userProfile: UserProfile | undefined;
  }

  beforeEach(() => {});

  it('should return init state', () => {
    const action = {} as any;
    const newState = loginOrchestrationReducer(undefined, action);

    expect(newState).toEqual(loginOrchestrationInitialState);
  });

  it('should set the userProfile object in state if the LoadUserProfileSuccess action is dispatched', () => {
    const initial = loginOrchestrationInitialState;
    const action = new LoadUserProfileSuccess(mockUserProfile);
    const newState = loginOrchestrationReducer(initial, action);

    expect(newState.userProfile).toEqual(mockUserProfile);
  });

  it('should set isInternalUser to true in state if the LoadUserProfileSuccess action is dispatched', () => {
    const initial = loginOrchestrationInitialState;
    const action = new LoadUserProfileSuccess(mockUserProfile);
    const newState = loginOrchestrationReducer(initial, action);

    expect(newState.isInternalUser).toEqual(true);
  });

  it('should clear the userProfile object in state if the LoadUserProfileFailure action is dispatched', () => {
    const fake = new FakeState();
    fake.userProfile = mockUserProfile;

    const action = new LoadUserProfileFailure(null);
    const newState = loginOrchestrationReducer(fake, action);
    
    expect(newState.userProfile).toEqual(undefined);
  });

  it('should set isInternalUser to false in state if the LoadUserProfileFailure action is dispatched', () => {
    const fake = new FakeState();
    fake.isInternalUser = true;
    
    const action = new LoadUserProfileFailure(null);
    const newState = loginOrchestrationReducer(fake, action);

    expect(newState.isInternalUser).toEqual(false);
  });
});