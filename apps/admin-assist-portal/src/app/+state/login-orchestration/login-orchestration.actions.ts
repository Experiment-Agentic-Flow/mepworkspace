import { Action } from "@ngrx/store";
import { UserProfile } from "../../models/admin-assist-service/responses/user-profile.model";

export enum LoginOrchestrationActionTypes {
  LoadUserProfile = '[Login Orchestration] Load User Profile',
  LoadUserProfileSuccess = '[Login Orchestration] Load User Profile Success',
  LoadUserProfileFailure = '[Login Orchestration] Load User Profile Failure',
}

export class LoadUserProfile implements Action {
  readonly type = LoginOrchestrationActionTypes.LoadUserProfile;
}

export class LoadUserProfileSuccess implements Action {
  readonly type = LoginOrchestrationActionTypes.LoadUserProfileSuccess;
  constructor(public userProfile: UserProfile) {}
}

export class LoadUserProfileFailure implements Action {
  readonly type = LoginOrchestrationActionTypes.LoadUserProfileFailure;
  constructor(public error: any) {}
}

export type LoginOrchestrationActionsUnion =
  | LoadUserProfile
  | LoadUserProfileSuccess
  | LoadUserProfileFailure;