import { SessionToken } from "../../model/sessionToken.model";
import { AuthApiActions, AuthActions } from "../actions";

export interface AuthState {
    token: SessionToken | null;
    accessToken: string;
    authenticated: boolean;
  }
  
  export const initialState: AuthState = {
    accessToken: null,
    token: null,
    authenticated: false
  };
  
  export function authreducer(
    state = initialState,
    action: AuthApiActions.AuthApiActionsUnion | AuthActions.AuthActionsUnion
  ): AuthState {
    switch (action.type) {

        case AuthActions.AuthActionTypes.SetToken: {
            return {
                ...state, token: action.payload, authenticated: true, accessToken: action.payload.accessToken
            }
        };

    //   case AuthApiActions.AuthApiActionTypes.LoginSuccess: {
    //     return {
    //       ...state,
    //       token: action.payload.token
    //     };
    //   }
  
      case AuthActions.AuthActionTypes.Logout: {
        return initialState;
      }
  
      default: {
        return state;
      }
    }
  }
  
  export const getUser = (state: AuthState) => state;
  