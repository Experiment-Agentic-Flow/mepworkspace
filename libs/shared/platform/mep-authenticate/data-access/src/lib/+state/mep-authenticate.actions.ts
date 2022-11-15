import { Action } from '@ngrx/store';
import { SessionToken } from '../models/session-token.model';

export enum MepAuthenticateActionTypes {
  Logout = '[MepAuthenticate] Logout',
  LogoutProcessing = '[MepAuthenticate] Logout Processing',
  LogoutSuccess = '[MepAuthenticate] Logout Success',
  SetToken = '[MepAuthenticate] SetToken',
  TokenRefreshSuccess = '[MepAuthenticate] Token Refresh Success',
  TokenRefreshFailed = '[MepAuthenticate] Token Refresh Failed',
  CLEAR_TOKEN = '[MepAuthenticate] ClearToken',
  CLEAR_TOKEN_FF = '[MepAuthenticate] ClearToken Under Feature Flag',
  GetSession = '[MepAuthenticate] GetSession',
  SessionAcquired = '[MepAuthenticate] SessionAcquired',
  GetSessionError = '[MepAuthenticate] GetSessionError',
  ClearSession = '[MepAuthenticate] ClearSession',
  Authorize = '[MepAuthenticate] Authorize',
  UpdateAccessToken = '[MepAuthenticate] Update Access Token',
  Login = '[MepAuthenticate] Login',
  AuthenticatedLogin = '[MepAuthenticate] Authenticating Login',
  LoginIsValid = '[MepAuthenticate] Login Is Valid',
  DeleteLicense = '[MepAuthenticate] Delete License',
}

export class SetToken implements Action {
  readonly type = MepAuthenticateActionTypes.SetToken;
  constructor(public payload: SessionToken) {}
}

export class TokenRefreshSuccess implements Action {
  readonly type = MepAuthenticateActionTypes.TokenRefreshSuccess;
  constructor(public payload: { refreshedToken: SessionToken; expiredToken: SessionToken }) {}
}

export class TokenRefreshFailed implements Action {
  readonly type = MepAuthenticateActionTypes.TokenRefreshFailed;
  constructor(public payload: SessionToken) {}
}
export class ClearToken implements Action {
  readonly type = MepAuthenticateActionTypes.CLEAR_TOKEN;
}

export class ClearTokenUnderFeatureFlag implements Action {
  readonly type = MepAuthenticateActionTypes.CLEAR_TOKEN_FF;
  constructor(public isClearLocalStorageEnabled: boolean) {}
}

export class DeleteLicense implements Action {
  readonly type = MepAuthenticateActionTypes.DeleteLicense;
}
export class Logout implements Action {
  readonly type = MepAuthenticateActionTypes.Logout;
}

export class LogoutProcessing implements Action {
  readonly type = MepAuthenticateActionTypes.LogoutProcessing;
  constructor(public payload: string) {}
}

export class LogoutSuccess implements Action {
  readonly type = MepAuthenticateActionTypes.LogoutSuccess;
  constructor(public payload: SessionToken) {}
}

export class GetSession implements Action {
  readonly type = MepAuthenticateActionTypes.GetSession;
}

export class ClearSession implements Action {
  readonly type = MepAuthenticateActionTypes.ClearSession;
}

export class SessionAcquired implements Action {
  readonly type = MepAuthenticateActionTypes.SessionAcquired;
}

export class GetSessionError implements Action {
  readonly type = MepAuthenticateActionTypes.GetSessionError;
  constructor(public payload: any) {}
}

export class Authorize implements Action {
  readonly type = MepAuthenticateActionTypes.Authorize;
  constructor(public accessToken: string) {}
}

export class UpdateAccessToken implements Action {
  readonly type = MepAuthenticateActionTypes.UpdateAccessToken;
  constructor(public accessToken: string) {}
}

export class Login implements Action {
  readonly type = MepAuthenticateActionTypes.Login;
  constructor(public code: string, public productId: string) {}
}

export class AuthenticatedLogin implements Action {
  readonly type = MepAuthenticateActionTypes.AuthenticatedLogin;
  constructor(public payload: SessionToken) {}
}

export class LoginIsValid implements Action {
  readonly type = MepAuthenticateActionTypes.LoginIsValid;
}

export type MepAuthenticateActionsUnion =
  | Logout
  | ClearToken
  | SetToken
  | GetSession
  | SessionAcquired
  | GetSessionError
  | ClearSession
  | Login
  | AuthenticatedLogin
  | LoginIsValid
  | TokenRefreshSuccess
  | TokenRefreshFailed
  | DeleteLicense;
