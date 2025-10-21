import { UserProfile } from "../../models/user-profile.model";
import * as LoginOrchestrationActions from "./login-orchestration.actions";

export const LOGIN_ORCHESTRATION_FEATURE_KEY = 'userContext';

export interface LoginOrchestrationState {
  isInternalUser: boolean;
  userProfile: UserProfile | undefined;
}

export const loginOrchestrationInitialState: LoginOrchestrationState = {
  isInternalUser: false,
  userProfile: undefined
};

export function loginOrchestrationReducer(
  state = loginOrchestrationInitialState,
  action: LoginOrchestrationActions.LoginOrchestrationActionsUnion
): LoginOrchestrationState {
  switch (action.type) {
    case LoginOrchestrationActions.LoginOrchestrationActionTypes.LoadUserProfileSuccess:
      return {
        ...state,
        isInternalUser: true,
        userProfile: action.userProfile
      };

    case LoginOrchestrationActions.LoginOrchestrationActionTypes.LoadUserProfileFailure:
      return {
        ...state,
        isInternalUser: false,
        userProfile: undefined
      };
      
    default:
      return state;
  }
}