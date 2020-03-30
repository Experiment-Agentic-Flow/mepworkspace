import { AppconfigAction, AppconfigActionTypes } from './appconfig.actions';

export const APPCONFIG_FEATURE_KEY = 'appconfig';

/**
 * Interface for the 'Appconfig' data used in
 *  - AppconfigState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Entity { }

export interface AppconfigState {
  // list: Entity[]; // list of Appconfig; analogous to a sql normalized table
  // selectedId?: string | number; // which Appconfig record has been selected
  // loaded: boolean; // has the Appconfig list been loaded
  // error?: any; // last none error (if any)
  isExpand: boolean; // has the app nav menu expand
}

export interface AppconfigPartialState {
  readonly [APPCONFIG_FEATURE_KEY]: AppconfigState;
}

export const appConfigInitialState: AppconfigState = {
  // list: [],
  // loaded: false,
  isExpand: true
};

export function reducer(state: AppconfigState = appConfigInitialState, action: AppconfigAction): AppconfigState {
  switch (action.type) {
    // case AppconfigActionTypes.AppconfigLoaded: {
    //   state = {
    //     ...state,
    //     list: action.payload,
    //     loaded: true
    //   };
    //   break;
    // }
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
