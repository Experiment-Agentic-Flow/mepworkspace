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
