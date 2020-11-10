import { Action } from '@ngrx/store';
import { SessionToken, McaaAuthDetails } from '@hcworkspace/data-models/estimate-models';

export enum AuthActionTypes {
  LOG_OUT = '[Auth] Logout',
  LOG_OUT_SUCCESS = '[Auth] Logout Success',
  SetToken = '[Auth] SetToken',
  CLEAR_TOKEN = '[Auth] ClearToken',
  GetSession = '[Auth] GetSession',
  SessionAcquired = '[Auth] SessionAcquired',
  GetSessionError = '[Auth] GetSessionError',
  ClearSession = '[Auth] ClearSession',
  AuthenticateMcaaToken = '[Auth] AuthenticateMcaaToken',
  SaveMcaaDetails = '[Auth] SaveMcaaDetails',
  ExpireMcaaToken = '[Auth] ExpireMcaaToken',
  FailedMcaaAuthentication = '[Auth] FailedMcaaAuthentication',
  SendGainsightInfo = '[Auth] SendGainsightInfo',
  NavigateToCustomer = '[Auth] Navigate To Customer',
  LoginViaTpass = '[Auth] Login Via Tpass',
  LoginIsValid = '[Auth] Login Is Valid',
  NavigateToEstimate = '[Auth] Navigate To Estimate'
}

export class SetToken implements Action {
  readonly type = AuthActionTypes.SetToken;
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

export class AuthenticateMcaaToken implements Action {
  readonly type = AuthActionTypes.AuthenticateMcaaToken;
  constructor(
    public mcaaAuthDetails: McaaAuthDetails,
    public isAtLogonCheck: boolean,
    public existingMcaaAuthDetails: McaaAuthDetails
  ) {}
}

export class SaveMcaaDetails implements Action {
  readonly type = AuthActionTypes.SaveMcaaDetails;
  constructor(public mcaaAuthDetails: McaaAuthDetails) {}
}

export class ExpireMcaaToken implements Action {
  readonly type = AuthActionTypes.ExpireMcaaToken;
  constructor(public mcaaAuthDetails: McaaAuthDetails) {}
}

export class FailedMcaaAuthentication implements Action {
  readonly type = AuthActionTypes.FailedMcaaAuthentication;
  constructor() {}
}

export class SendGainsightInfo implements Action {
  readonly type = AuthActionTypes.SendGainsightInfo;
}

export class NavigateToCustomer implements Action {
  readonly type = AuthActionTypes.NavigateToCustomer;
}

export class LoginViaTpass implements Action {
  readonly type = AuthActionTypes.LoginViaTpass;
  constructor(public code: string, public productId: string) {}
}

export class LoginIsValid implements Action {
  readonly type = AuthActionTypes.LoginIsValid;
}

export class NavigateToEstimate implements Action {
  readonly type = AuthActionTypes.NavigateToEstimate;
}
export type AuthActionsUnion =
  | Logout
  | ClearToken
  | SetToken
  | GetSession
  | SessionAcquired
  | GetSessionError
  | ClearSession
  | AuthenticateMcaaToken
  | SaveMcaaDetails
  | ExpireMcaaToken
  | FailedMcaaAuthentication
  | SendGainsightInfo
  | NavigateToCustomer
  | LoginViaTpass
  | LoginIsValid
  | NavigateToEstimate;
