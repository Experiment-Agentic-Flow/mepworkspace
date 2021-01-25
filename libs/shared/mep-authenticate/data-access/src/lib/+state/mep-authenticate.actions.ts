import { Action } from '@ngrx/store';
import { SessionToken } from '../models/session-token.model';

export enum MepAuthenticateActionTypes {
  LOG_OUT = '[MepAuthenticate] Logout',
  LOG_OUT_SUCCESS = '[MepAuthenticate] Logout Success',
  SetToken = '[MepAuthenticate] SetToken',
  CLEAR_TOKEN = '[MepAuthenticate] ClearToken',
  GetSession = '[MepAuthenticate] GetSession',
  SessionAcquired = '[MepAuthenticate] SessionAcquired',
  GetSessionError = '[MepAuthenticate] GetSessionError',
  ClearSession = '[MepAuthenticate] ClearSession',
  NavigateToCustomer = '[MepAuthenticate] Navigate To Customer',
  NavigateToEstimate = '[MepAuthenticate] Navigate To Estimate',
  Login = '[MepAuthenticate] Login',
  LoginIsValid = '[MepAuthenticate] Login Is Valid'
}

export class SetToken implements Action {
  readonly type = MepAuthenticateActionTypes.SetToken;
  constructor(public payload: SessionToken) {}
}

export class ClearToken implements Action {
  readonly type = MepAuthenticateActionTypes.CLEAR_TOKEN;
}

export class Logout implements Action {
  readonly type = MepAuthenticateActionTypes.LOG_OUT;
  constructor(public payload: string) {}
}

export class LogoutSuccess implements Action {
  readonly type = MepAuthenticateActionTypes.LOG_OUT_SUCCESS;
  constructor() {}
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

export class NavigateToCustomer implements Action {
  readonly type = MepAuthenticateActionTypes.NavigateToCustomer;
}

export class Login implements Action {
  readonly type = MepAuthenticateActionTypes.Login;
  constructor(public code: string, public productId: string) {}
}

export class LoginIsValid implements Action {
  readonly type = MepAuthenticateActionTypes.LoginIsValid;
}

export class NavigateToEstimate implements Action {
  readonly type = MepAuthenticateActionTypes.NavigateToEstimate;
}
export type MepAuthenticateActionsUnion =
  | Logout
  | ClearToken
  | SetToken
  | GetSession
  | SessionAcquired
  | GetSessionError
  | ClearSession
  | NavigateToCustomer
  | Login
  | LoginIsValid
  | NavigateToEstimate;
