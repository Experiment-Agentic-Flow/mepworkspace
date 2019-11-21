import * as AuthActions from '../actions/actions';
import { SessionToken, McaaAuthDetails } from '@hcworkspace/mepauthenticate';

export const AUTH_FEATURE_KEY = 'auth';

export interface AuthState {
  token: SessionToken | null;
  accessToken: string;
  accessTokenExpiration: Date | null;
  authenticated: boolean;
  sessionAcquired: boolean;
  mcaaAuthDetails: McaaAuthDetails | null;
}

export const initialState: AuthState = {
  accessToken: null,
  accessTokenExpiration: null,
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
      const now = new Date();
      const expiration = now.setTime( now.getTime() + (14 * 60 * 60 * 1000  ) );  // TID access tokens live for 14 hours
      const xpDate = new Date(expiration);
      return {
        ...state,
        token: action.payload,
        authenticated: true,
        accessToken: action.payload.accessToken,
        accessTokenExpiration: xpDate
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
    }

    case AuthActions.AuthActionTypes.FailedMcaaAuthentication: {
      return {
        ...state,
        mcaaAuthDetails: {
          mcaaToken: undefined,
          mcaaLinkDate: undefined,
          mcaaTokenExpired: undefined,
          invalidMcaaToken: true
        }
      }
    }

    default: {
      return state;
    }
  }
}