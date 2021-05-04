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
      const result = {
        ...state,
        token: action.payload,
        authenticated: true,
      };
      return result;
    }

    case MepAuthenticateActions.MepAuthenticateActionTypes.CLEAR_TOKEN: {
    //return mepAuthenticateInitialState;
      //!!!MY ATTEMPT AT PRESERVING THE idToken (BUT UNFORTUNATELY STATE IS CLEARED BY app.reducer.ts) ...
      console.log('CLEAR_TOKEN() : Old state...'); //!!!
      console.dir({ ...state }); //!!!
      const result = mepAuthenticateInitialState;
      result.token = <any>{ idToken: state?.token?.idToken };
      console.log('CLEAR_TOKEN() : New state...'); //!!!
      console.dir({ ...state }); //!!!
      return result;
    }

    case MepAuthenticateActions.MepAuthenticateActionTypes.SessionAcquired: {
      return {
        ...state,
        sessionAcquired: true,
      };
    }

    case MepAuthenticateActions.MepAuthenticateActionTypes.ClearSession: {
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
