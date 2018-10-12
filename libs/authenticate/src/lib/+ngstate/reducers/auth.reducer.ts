import { SessionToken } from "../../model/sessionToken.model";
import { AuthActions } from "../actions";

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
    action: AuthActions.AuthActionsUnion
  ): AuthState {
    switch (action.type) {

        case AuthActions.AuthActionTypes.SetToken: {
            return {
                ...state, token: action.payload, authenticated: true, accessToken: action.payload.accessToken
            }
        };

      case AuthActions.AuthActionTypes.CLEAR_TOKEN: {
        return initialState;
      }
  
      default: {
        return state;
      }
    }
  }
  
  export const getUser = (state: AuthState) => state;
  