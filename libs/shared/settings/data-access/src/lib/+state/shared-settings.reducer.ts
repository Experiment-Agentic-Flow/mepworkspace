import { createReducer, on, Action } from '@ngrx/store';
import * as SharedSettingsActions from './shared-settings.actions';
import { UserAppData } from '@hcworkspace/data-models/estimate-models';
import { CanvasSettings } from '@hcworkspace/data-models/estimate-models';

export const SHARED_SETTINGS_FEATURE_KEY = 'sharedSettings';

export interface UserAppSettingsState {
  userAppDataLoaded: boolean;
  userAppSettings: UserAppData;
  selectedSymbolPointIds: string[],
  loadedSelectedSymbolPointIds: boolean,
  loadedupdatedSymbolPointIds:boolean
}

export interface SharedSettingsPartialState {
  readonly [SHARED_SETTINGS_FEATURE_KEY]: UserAppSettingsState;
}

const defaultData: { canvasSettings: CanvasSettings } = {
  canvasSettings: {
    verticalLength: '',
    adderValue: 0,
    showOnCanvas: true,
    polarSettings: {
      polarCountEnabled: false,
      angleInterval: 45,
    }
  }
}

export const initialState: UserAppSettingsState = {
  userAppDataLoaded: false,
  userAppSettings: <UserAppData>{ },
  selectedSymbolPointIds: [],
  loadedSelectedSymbolPointIds: false,
  loadedupdatedSymbolPointIds:false
};

const sharedSettingsReducer = createReducer(
  initialState,
  on(SharedSettingsActions.UserAppSettingsSaved, (state: UserAppSettingsState, action) => ({
    ...state,
    userAppSettings: action.payload
  })),

  on(SharedSettingsActions.UserAppSettingsLoaded, (state: UserAppSettingsState, action) => ({
    ...state,
    userAppSettings: action.payload ?? defaultData,
    userAppDataLoaded: true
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
    on(SharedSettingsActions.LoadUpdatedSymbolPointIds,(state) => {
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

export function reducer(state: UserAppSettingsState | undefined, action: Action) {
  return sharedSettingsReducer(state, action);
}
