import { Action } from '@ngrx/store';
import { SessionToken } from '../../../authenticate/model/sessionToken.model';

export enum AuthActionTypes {
  LOG_OUT = '[Auth] Logout',
  SetToken = '[Auth] SetToken',
  CLEAR_TOKEN = '[Auth] ClearToken'
}

export class SetToken implements Action {
  readonly type = AuthActionTypes.SetToken;
  constructor(public payload: SessionToken) { }
}

export class ClearToken implements Action {
  readonly type = AuthActionTypes.CLEAR_TOKEN;
}

export class Logout implements Action {
  readonly type = AuthActionTypes.LOG_OUT;
  constructor(public payload: string) { }
}

export type AuthActionsUnion =
  | Logout
  | ClearToken
  | SetToken;
