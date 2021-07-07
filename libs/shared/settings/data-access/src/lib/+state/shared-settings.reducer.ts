import { createReducer, on, Action } from '@ngrx/store';
import * as SharedSettingsActions from './shared-settings.actions';
import { UserAppData } from '@hcworkspace/data-models/estimate-models';

export const SHARED_SETTINGS_FEATURE_KEY = 'sharedSettings';

export interface UserAppSettingsState {
  userAppDataLoaded: boolean;
  userAppSettings: UserAppData;
  selectedSymbolPoints: any [],
  loadedSelectedSymbolPoints: boolean,
  loadedupdatedSymbolPoints:boolean
}

export interface SharedSettingsPartialState {
  readonly [SHARED_SETTINGS_FEATURE_KEY]: UserAppSettingsState;
}


export const initialState: UserAppSettingsState = {
  userAppDataLoaded: false,
  userAppSettings: <UserAppData>{ },
  selectedSymbolPoints: [],
  loadedSelectedSymbolPoints: false,
  loadedupdatedSymbolPoints:false
};

const sharedSettingsReducer = createReducer(
  initialState,
  on(SharedSettingsActions.UserAppSettingsSaved, (state: UserAppSettingsState, action) => ({
    ...state,
    userAppSettings: action.payload
  })),

  on(SharedSettingsActions.UserAppSettingsLoaded, (state: UserAppSettingsState, action) => ({
    ...state,
    userAppSettings: action.payload,
    userAppDataLoaded: true
  })),

    // selected symbol points
    on(SharedSettingsActions.LoadSelectedSymbolPoints, (state) => {
      return {
        ...state
      }
    }),
  
    on(SharedSettingsActions.LoadSelectedSymbolPointsSuccess, (state, action) => {
      // state.symbolPoints.forEach(symbolPoint => {
      //     action.payload.forEach(selectedPoint => {
      //       if(selectedPoint == symbolPoint['id']){
      //         symbolPoint['isChecked'] = true;
      //       }
      //     })
      // });
      return {
        ...state,
        selectedSymbolPoints: action.payload,
        loadedSelectedSymbolPoints: true
      }
    }),
  
    on(SharedSettingsActions.LoadSelectedSymbolPointsFailure, (state) => {
      return {
        ...state,
        loadedSelectedSymbolPoints: false
      }
    }),
  
    //updated symbol points
    on(SharedSettingsActions.LoadUpdatedSymbolPoints,(state) => {
      return {
        ...state,
      }
    }),
    
    on(SharedSettingsActions.LoadUpdatedSymbolPointsSuccess, (state, action) => {
      return {
        ...state,
        selectedSymbolPoints: action.payload,
        loadedupdatedSymbolPoints: true
      };
    }),
   
    on(SharedSettingsActions.LoadUpdatedSymbolPointsFailure, (state) => {
      return {
        ...state,
        loadedupdatedSymbolPoints: false
      };
    }),
);

export function reducer(state: UserAppSettingsState | undefined, action: Action) {
  return sharedSettingsReducer(state, action);
}
