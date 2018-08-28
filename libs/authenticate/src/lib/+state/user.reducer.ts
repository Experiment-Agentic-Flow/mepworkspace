import { UserAction, UserActionTypes } from './user.actions';

/**
 * Interface for the 'User' data used in
 *  - UserState, and
 *  - userReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Entity {
  uuid: string;
  expires: string;
  accessToken: string;
  idToken: string;
  name: string;
  email: string;
  roles: string[];
  jwt: string;
}

export interface UserState {
   //list: Entity[]; // list of User; analogous to a sql normalized table
  // selectedId?: string | number; // which User record has been selected
   //loaded: boolean; // has the User list been loaded
  // error?: any; // last none error (if any)
  token: Entity;
  authenticated: boolean;
}
 

export const initialState: UserState = {
  // list: [],
  // loaded: false
  token: null,
  authenticated: false
};

/*export function userReducer(
  state: UserState = initialState,
  action: UserAction
): UserState {
  switch (action.type) {
    case UserActionTypes.UserLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }
  }
  return state;
}*/
export function userReducer(state = initialState, action: UserAction) {
  switch (action.type) {
      case (UserActionTypes.LOGOUT):
      return {
          ...state,
          token: null,
          authenticated: false
      };
      case (UserActionTypes.SET_TOKEN):
      return {
          ...state, token: action.payload, authenticated: true
      };
      default:
      return state;
  }
}