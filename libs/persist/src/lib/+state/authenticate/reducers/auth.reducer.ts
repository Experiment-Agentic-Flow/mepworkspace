import * as AuthActions from '../actions/actions';
import { SessionToken } from '../../../authenticate/model/sessionToken.model';
import { McaaAuthDetails } from '../../../authenticate/model/mcaa-auth-details.model';

export const AUTH_FEATURE_KEY = 'auth';

export interface AuthState {
  token: SessionToken | null;
  accessToken: string;
  authenticated: boolean;
  sessionAcquired: boolean;
  mcaaAuthDetails: McaaAuthDetails | null;
}

export const initialState: AuthState = {
  accessToken: null,
  token: null,
  authenticated: false,
  sessionAcquired: false,
  mcaaAuthDetails: {
    mcaaToken: undefined,
    mcaaLinkDate: undefined,
    mcaaTokenExpired: undefined
  }
};

export function authreducer(
  state = initialState,
  action: AuthActions.AuthActionsUnion
): AuthState {
  switch (action.type) {
    case AuthActions.AuthActionTypes.SetToken: {
      return {
        ...state,
        token: action.payload,
        authenticated: true,
        accessToken: action.payload.accessToken
      }
    };

    case AuthActions.AuthActionTypes.CLEAR_TOKEN: {
      return initialState;
    };

    case AuthActions.AuthActionTypes.SessionAcquired: {
      return {
        ...state, sessionAcquired: true
      }
    }

    case AuthActions.AuthActionTypes.ClearSession: {
      return {
        ...state, sessionAcquired: false
      }
    }

    case AuthActions.AuthActionTypes.SaveMcaaDetails: {
      return {
        ...state,
        mcaaAuthDetails: action.mcaaAuthDetails
        }
      }
      case AuthActions.AuthActionTypes.ExpireMcaaToken: {
        return {
          ...state,
          mcaaAuthDetails: {
            mcaaToken: action.mcaaAuthDetails.mcaaToken,
            mcaaLinkDate: action.mcaaAuthDetails.mcaaLinkDate,
            mcaaTokenExpired: true
          }
        }
        break;
      }
      case AuthActions.AuthActionTypes.FailedMcaaAuthentication: {
        return {
          ...state,
          mcaaAuthDetails: {
            mcaaToken: action.mcaaAuthDetails.mcaaToken,
            mcaaLinkDate: action.mcaaAuthDetails.mcaaLinkDate,
            mcaaTokenExpired: action.mcaaAuthDetails.mcaaTokenExpired,
            invalidMccaToken: true
          }
        }
        break;
      }
  
    default: {
      return state;
    }
  }
}