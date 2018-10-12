import { Action } from '@ngrx/store';
import { SessionToken } from '../../model/sessionToken.model';

export enum AuthActionTypes {
    
    Logout = '[Auth] Logout',
    SetToken = '[Auth] SetToken',
    // LogoutConfirmation = '[Auth] Logout Confirmation',
    // LogoutConfirmationDismiss = '[Auth] Logout Confirmation Dismiss',
  }

  export class SetToken implements Action {
  readonly type = AuthActionTypes.SetToken;

  constructor(public payload: SessionToken) {}
}

  export class Logout implements Action {
    readonly type = AuthActionTypes.Logout;
  }
  
  // export class LogoutConfirmation implements Action {
  //   readonly type = AuthActionTypes.LogoutConfirmation;
  // }
  
  // export class LogoutConfirmationDismiss implements Action {
  //   readonly type = AuthActionTypes.LogoutConfirmationDismiss;
  // }
  
  export type AuthActionsUnion =
    | Logout
    | SetToken;
    // | LogoutConfirmation
    // | LogoutConfirmationDismiss;
  