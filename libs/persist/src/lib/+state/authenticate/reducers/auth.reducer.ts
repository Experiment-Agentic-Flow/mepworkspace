import * as AuthActions from '../actions/actions';
import { AuthState, authInitialState } from '@hcworkspace/data-models/estimate-models';

export function authreducer(
  state = authInitialState,
  action: AuthActions.AuthActionsUnion
): AuthState {
  switch (action.type) {
    case AuthActions.AuthActionTypes.SetToken: {
      return {
        ...state,
        token: action.payload,
        authenticated: true       
      }
    };

    case AuthActions.AuthActionTypes.CLEAR_TOKEN: {
      return authInitialState;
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

    default: {
      return state;
    }
  }
}
