import { Action } from '@ngrx/store';
import { SessionToken } from '../models/session-token.model';

export enum MepAuthenticateActionTypes {
  LOG_OUT = '[MepAuthenticate] Logout',
  LOG_OUT_SUCCESS = '[MepAuthenticate] Logout Success',
  SetToken = '[MepAuthenticate] SetToken',
  TokenRefresh = '[MepAuthenticate] TokenRefresh',
  TokenRefreshFailed = '[MepAuthenticate] TokenRefreshFailed',
  CLEAR_TOKEN = '[MepAuthenticate] ClearToken',
  GetSession = '[MepAuthenticate] GetSession',
  SessionAcquired = '[MepAuthenticate] SessionAcquired',
  GetSessionError = '[MepAuthenticate] GetSessionError',
  ClearSession = '[MepAuthenticate] ClearSession',
  Authorize = '[MepAuthenticate] Authorize',
  Login = '[MepAuthenticate] Login',
  AuthenticatedLogin = '[MepAuthenticate] Authenticating Login',
  LoginIsValid = '[MepAuthenticate] Login Is Valid',
}

export class SetToken implements Action {
  readonly type = MepAuthenticateActionTypes.SetToken;
  constructor(public payload: SessionToken) { }
}

export class TokenRefresh implements Action {
  readonly type = MepAuthenticateActionTypes.TokenRefresh;
  constructor(public payload: SessionToken) { }
}

export class TokenRefreshFailed implements Action {
  readonly type = MepAuthenticateActionTypes.TokenRefreshFailed;
  constructor(public payload: SessionToken) { }
}
export class ClearToken implements Action {
  readonly type = MepAuthenticateActionTypes.CLEAR_TOKEN;
}

export class Logout implements Action {
  readonly type = MepAuthenticateActionTypes.LOG_OUT;
  constructor(public payload: string) { }
}

export class LogoutSuccess implements Action {
  readonly type = MepAuthenticateActionTypes.LOG_OUT_SUCCESS;
  constructor(public payload: SessionToken) { }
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
  constructor(public payload: any) { }
}

export class Authorize implements Action {
  readonly type = MepAuthenticateActionTypes.Authorize;
  constructor(public accessToken: string) { }
}

export class Login implements Action {
  readonly type = MepAuthenticateActionTypes.Login;
  constructor(public code: string, public productId: string) { }
}

export class AuthenticatedLogin implements Action {
  readonly type = MepAuthenticateActionTypes.AuthenticatedLogin;
  constructor(public sessionToken: SessionToken) { }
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
  | TokenRefresh
  | TokenRefreshFailed