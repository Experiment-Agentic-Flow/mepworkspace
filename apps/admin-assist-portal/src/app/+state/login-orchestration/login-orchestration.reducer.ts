import { UserProfile } from "../../models/responses/user-profile.model";
import * as LoginOrchestrationActions from "./login-orchestration.actions";

export const LOGIN_ORCHESTRATION_FEATURE_KEY = 'userContext';

export interface LoginOrchestrationState {
  userProfile: UserProfile | null;
}

export const loginOrchestrationInitialState: LoginOrchestrationState = {
  userProfile: null
};

export function loginOrchestrationReducer(
  state = loginOrchestrationInitialState,
  action: LoginOrchestrationActions.LoginOrchestrationActionsUnion
): LoginOrchestrationState {
  switch (action.type) {
    case LoginOrchestrationActions.LoginOrchestrationActionTypes.LoadUserProfileSuccess:
      return {
        ...state,
        userProfile: action.userProfile
      };

    case LoginOrchestrationActions.LoginOrchestrationActionTypes.LoadUserProfileFailure:
      return {
        ...state,
        userProfile: null
      };
      
    default:
      return state;
  }
}