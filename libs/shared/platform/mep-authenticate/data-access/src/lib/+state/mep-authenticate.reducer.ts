import { SessionToken } from '../models/session-token.model';
import * as MepAuthenticateActions from './mep-authenticate.actions';

export const MEP_AUTHENTICATE_FEATURE_KEY = 'mepauthenticate';

export interface MepAuthenticateState {
  token: SessionToken | null;
  authenticated: boolean;
  sessionAcquired: boolean;
}

export const mepAuthenticateInitialState: MepAuthenticateState = {
  token: null,
  authenticated: false,
  sessionAcquired: false,
};

export function mepAuthenticateReducer(
  state = mepAuthenticateInitialState,
  action: MepAuthenticateActions.MepAuthenticateActionsUnion
): MepAuthenticateState {
  switch (action.type) {
    case MepAuthenticateActions.MepAuthenticateActionTypes.SetToken: {
      console.log('mep-authenticate.reducer', 'Setting token, updating authentication state', action.payload);
      const result = {
        ...state,
        token: action.payload,
        authenticated: true,
      };
      return result;
    }

    case MepAuthenticateActions.MepAuthenticateActionTypes.TokenRefreshSuccess: {
      console.log('mep-authenticate.reducer', 'Token refresh successful, updating state with new token');
      const result = {
        ...state,
        token: action.payload.refreshedToken,
      };
      return result;
    }

    case MepAuthenticateActions.MepAuthenticateActionTypes.SessionDeleted:
    case MepAuthenticateActions.MepAuthenticateActionTypes.DeleteSessionError:
    case MepAuthenticateActions.MepAuthenticateActionTypes.TokenRefreshFailed: {
      console.log('mep-authenticate.reducer', 'Session deleted or token refresh failed, resetting authentication state');
      return {
        ...state,
        authenticated: false,
      };
    }
    case MepAuthenticateActions.MepAuthenticateActionTypes.CLEAR_TOKEN: {
      console.log('mep-authenticate.reducer', 'Clearing token, resetting authentication state');
      return mepAuthenticateInitialState;
    }

    case MepAuthenticateActions.MepAuthenticateActionTypes.SessionAcquired: {
      console.log('mep-authenticate.reducer', 'Session acquired, updating session state');
      return {
        ...state,
        sessionAcquired: true,
      };
    }

    case MepAuthenticateActions.MepAuthenticateActionTypes.ClearSession: {
      console.log('mep-authenticate.reducer', 'Clearing session, resetting session state');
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
