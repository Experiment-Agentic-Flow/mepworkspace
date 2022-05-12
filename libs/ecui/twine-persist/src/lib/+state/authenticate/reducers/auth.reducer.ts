import { authInitialState, AuthState } from '../../../models/authstate.model';
import * as AuthActions from '../actions/actions';

export const AUTH_FEATURE_KEY = 'auth';

export function authreducer(state = authInitialState, action: AuthActions.AuthActionsUnion): AuthState {
  switch (action.type) {
    case AuthActions.AuthActionTypes.SetToken: {
      const now = new Date();
      const expiration = now.setTime(now.getTime() + 14 * 60 * 60 * 1000); // TID access tokens live for 14 hours
      const xpDate = new Date(expiration);
      return {
        ...state,
        token: action.payload,
        authenticated: true,
        accessToken: action.payload.accessToken,
        accessTokenExpiration: xpDate,
      };
    }

    case AuthActions.AuthActionTypes.TokenRefresh: {
      const result = {
        ...state,
        token: action.payload,
      };
      return result;
    }
    case AuthActions.AuthActionTypes.CLEAR_TOKEN: {
      return authInitialState;
    }

    case AuthActions.AuthActionTypes.SessionAcquired: {
      return {
        ...state,
        sessionAcquired: true,
      };
    }

    case AuthActions.AuthActionTypes.ClearSession: {
      return {
        ...state,
        sessionAcquired: false,
      };
    }

    default: {
      return state;
    }
  }
}
