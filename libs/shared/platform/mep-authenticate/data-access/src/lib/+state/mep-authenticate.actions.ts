import { Action } from '@ngrx/store';
import { SessionToken } from '../models/session-token.model';

export enum MepAuthenticateActionTypes {
  Logout = '[MepAuthenticate] Logout',
  LogoutProcessing = '[MepAuthenticate] Logout Processing',
  LogoutSuccess = '[MepAuthenticate] Logout Success',
  SetToken = '[MepAuthenticate] SetToken',
  TokenRefreshSuccess = '[MepAuthenticate] Token Refresh Success',
  TokenRefreshFailed = '[MepAuthenticate] Token Refresh Failed',
  // The token refresh was delegated to another tab
  TokenRefreshDelegated = '[MepAuthenticate] Token Refresh Delegated',
  // The token refresh which was delegated to another tab was successful. Used to reschedule the token refresh in the current tab.
  TokenRefreshDelegatedSuccess = '[MepAuthenticate] Token Refresh Delegated Success',
  CLEAR_TOKEN = '[MepAuthenticate] ClearToken',
  GetSession = '[MepAuthenticate] GetSession',
  DeleteSession = '[MepAuthenticate] DeleteSession',
  SessionDeleted = '[MepAuthenticate] SessionDeleted',
  SessionAcquired = '[MepAuthenticate] SessionAcquired',
  GetSessionError = '[MepAuthenticate] GetSessionError',
  DeleteSessionError = '[MepAuthenticate] DeleteSessionError',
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

export class TokenRefreshDelegated implements Action {
  readonly type = MepAuthenticateActionTypes.TokenRefreshDelegated;
  constructor(public expiringToken: SessionToken) {}
}

export class TokenRefreshDelegatedSuccess implements Action {
  readonly type = MepAuthenticateActionTypes.TokenRefreshDelegatedSuccess;
  constructor(public payload: { refreshedToken: SessionToken; expiredToken: SessionToken }) {}
}

export class TokenRefreshFailed implements Action {
  readonly type = MepAuthenticateActionTypes.TokenRefreshFailed;
  constructor(public payload: SessionToken) {}
}
export class ClearToken implements Action {
  readonly type = MepAuthenticateActionTypes.CLEAR_TOKEN;
}

export class DeleteLicense implements Action {
  readonly type = MepAuthenticateActionTypes.DeleteLicense;
}
export class Logout implements Action {
  readonly type = MepAuthenticateActionTypes.Logout;
  constructor(public logoutUrl: string = 'logout') {}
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

export class DeleteSession implements Action {
  readonly type = MepAuthenticateActionTypes.DeleteSession;
}

export class SessionDeleted implements Action {
  readonly type = MepAuthenticateActionTypes.SessionDeleted;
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

export class DeleteSessionError implements Action {
  readonly type = MepAuthenticateActionTypes.DeleteSessionError;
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
  constructor(
    public code: string,
    public productId: string
  ) {}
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
  | DeleteSession
  | SessionDeleted
  | SessionAcquired
  | GetSessionError
  | DeleteSessionError
  | ClearSession
  | Login
  | AuthenticatedLogin
  | LoginIsValid
  | TokenRefreshSuccess
  | TokenRefreshFailed
  | DeleteLicense;
