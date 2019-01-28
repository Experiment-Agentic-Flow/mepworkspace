import { Action } from '@ngrx/store';
import { SessionToken } from '../../../authenticate/model/sessionToken.model';

export enum AuthActionTypes {
  LOG_OUT = '[Auth] Logout',
  LOG_OUT_SUCCESS = '[Auth] Logout Success',
  SetToken = '[Auth] SetToken',
  CLEAR_TOKEN = '[Auth] ClearToken',
  SetSelectedCustomer = '[Auth] Set Selected Customer'
}

export class SetToken implements Action {
  readonly type = AuthActionTypes.SetToken;
  constructor(public payload: SessionToken) { }
}

export class ClearToken implements Action {
  readonly type = AuthActionTypes.CLEAR_TOKEN;
}

export class SetSelectedCustomer implements Action {
  readonly type = AuthActionTypes.SetSelectedCustomer;
  constructor(public payload: string) {}
}

export class Logout implements Action {
  readonly type = AuthActionTypes.LOG_OUT;
  constructor(public payload: string) { }
}

export class LogoutSuccess implements Action {
  readonly type = AuthActionTypes.LOG_OUT_SUCCESS;
  constructor() { }
}

export type AuthActionsUnion =
  | Logout
  | ClearToken
  | SetToken
  | SetSelectedCustomer;
