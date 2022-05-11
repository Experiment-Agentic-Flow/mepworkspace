import { AppconfigAction, AppconfigActionTypes } from './appconfig.actions';

export const APPCONFIG_FEATURE_KEY = 'appconfig';

export interface Entity { }

export interface AppconfigState {
  isExpand: boolean; // has the app nav menu expand
}

export interface AppconfigPartialState {
  readonly [APPCONFIG_FEATURE_KEY]: AppconfigState;
}

export const appConfigInitialState: AppconfigState = {
  isExpand: true
};

export function reducer(state: AppconfigState = appConfigInitialState, action: AppconfigAction): AppconfigState {
  switch (action.type) {
    case AppconfigActionTypes.SetNavMenuExpand: {
      state = {
        ...state,
        isExpand: action.isExpand
      };
      break;
    }
  }
  return state;
}
