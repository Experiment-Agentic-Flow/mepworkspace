import { createReducer, on, Action } from '@ngrx/store';
import * as SharedSettingsActions from './shared-settings.actions';
import { UserAppData } from '@hcworkspace/data-models/estimate-models';

export const SHARED_SETTINGS_FEATURE_KEY = 'settings';

export interface SettingsState {
  userAppAndCustomerDataLoaded: boolean;
  userAppAndCustomerData: UserAppData;
  selectedSymbolPointIds: string[],
  loadedSelectedSymbolPointIds: boolean,
  loadedupdatedSymbolPointIds: boolean
}

export interface SharedSettingsPartialState {
  readonly [SHARED_SETTINGS_FEATURE_KEY]: SettingsState;
}


export const initialState: SettingsState = {
  userAppAndCustomerDataLoaded: false,
  userAppAndCustomerData: <UserAppData>{},
  selectedSymbolPointIds: [],
  loadedSelectedSymbolPointIds: false,
  loadedupdatedSymbolPointIds: false
};

const sharedSettingsReducer = createReducer(
  initialState,
  on(SharedSettingsActions.SaveSettingsSuccess, (state: SettingsState, action) => ({
    ...state,
    userAppAndCustomerData: action.payload
  })),

  on(SharedSettingsActions.LoadSettingsSuccess, (state: SettingsState, action) => ({
    ...state,
    userAppAndCustomerData: action.payload,
    userAppAndCustomerDataLoaded: true
  })),

  // selected symbol points
  on(SharedSettingsActions.LoadSelectedSymbolPointIds, (state) => {
    return {
      ...state
    }
  }),

  on(SharedSettingsActions.LoadSelectedSymbolPointIdsSuccess, (state, action) => {
    return {
      ...state,
      selectedSymbolPointIds: action.payload,
      loadedSelectedSymbolPointIds: true
    }
  }),

  on(SharedSettingsActions.LoadSelectedSymbolPointIdsFailure, (state) => {
    return {
      ...state,
      loadedSelectedSymbolPointIds: false
    }
  }),

  //updated symbol points
  on(SharedSettingsActions.LoadUpdatedSymbolPointIds, (state) => {
    return {
      ...state,
    }
  }),

  on(SharedSettingsActions.LoadUpdatedSymbolPointIdsSuccess, (state, action) => {
    return {
      ...state,
      selectedSymbolPointIds: action.payload,
      loadedupdatedSymbolPointIds: true
    };
  }),

  on(SharedSettingsActions.LoadUpdatedSymbolPointIdsFailure, (state) => {
    return {
      ...state,
      loadedupdatedSymbolPointIds: false
    };
  }),
);

export function reducer(state: SettingsState | undefined, action: Action) {
  return sharedSettingsReducer(state, action);
}
