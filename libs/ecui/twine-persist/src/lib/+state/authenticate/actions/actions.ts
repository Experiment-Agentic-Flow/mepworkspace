import { Action } from '@ngrx/store';
import { SessionToken } from '../../../models/sessionToken.model';

export enum AuthActionTypes {
  LOG_OUT = '[Auth] Logout',
  LOG_OUT_SUCCESS = '[Auth] Logout Success',
  SetToken = '[Auth] SetToken',
  TokenRefresh = '[Auth] TokenRefresh',
  TokenRefreshFailed = '[Auth] TokenRefreshFailed',
  CLEAR_TOKEN = '[Auth] ClearToken',
  GetSession = '[Auth] GetSession',
  SessionAcquired = '[Auth] SessionAcquired',
  GetSessionError = '[Auth] GetSessionError',
  ClearSession = '[Auth] ClearSession',
  SendGainsightInfo = '[Auth] SendGainsightInfo',
  AuthenticatedLogin = '[Auth] Authenticating Login',
}

export class SetToken implements Action {
  readonly type = AuthActionTypes.SetToken;
  constructor(public payload: SessionToken) {}
}
export class TokenRefresh implements Action {
  readonly type = AuthActionTypes.TokenRefresh;
  constructor(public payload: SessionToken) {}
}

export class TokenRefreshFailed implements Action {
  readonly type = AuthActionTypes.TokenRefreshFailed;
  constructor(public payload: SessionToken) {}
}
export class ClearToken implements Action {
  readonly type = AuthActionTypes.CLEAR_TOKEN;
}

export class Logout implements Action {
  readonly type = AuthActionTypes.LOG_OUT;
  constructor(public payload: string) {}
}

export class LogoutSuccess implements Action {
  readonly type = AuthActionTypes.LOG_OUT_SUCCESS;
  constructor() {}
}

export class GetSession implements Action {
  readonly type = AuthActionTypes.GetSession;
}

export class ClearSession implements Action {
  readonly type = AuthActionTypes.ClearSession;
}

export class SessionAcquired implements Action {
  readonly type = AuthActionTypes.SessionAcquired;
}

export class GetSessionError implements Action {
  readonly type = AuthActionTypes.GetSessionError;
  constructor(public payload: any) {}
}

export class SendGainsightInfo implements Action {
  readonly type = AuthActionTypes.SendGainsightInfo;
}

export class AuthenticatedLogin implements Action {
  readonly type = AuthActionTypes.AuthenticatedLogin;
  constructor(public payload: SessionToken) {}
}

export type AuthActionsUnion =
  | Logout
  | ClearToken
  | SetToken
  | GetSession
  | SessionAcquired
  | GetSessionError
  | ClearSession
  | SendGainsightInfo
  | AuthenticatedLogin
  | TokenRefresh
  | TokenRefreshFailed;
