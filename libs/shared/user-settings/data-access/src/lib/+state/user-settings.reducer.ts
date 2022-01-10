import { createReducer, on, Action } from '@ngrx/store';
import * as SharedSettingsActions from './user-settings.actions';
import { UserAppData, CanvasSettings, PerformanceSettings, SegmentLengths, VerticalLengths } from '@hcworkspace/shared/user-settings/model';

export const USER_SETTINGS_FEATURE_KEY = 'userSettings';

export interface SettingsState {
  isUserSettingsLoaded: boolean;
  settings: UserAppData;
}

export interface SettingsPartialState {
  readonly [USER_SETTINGS_FEATURE_KEY]: SettingsState;
}

export const initialState: SettingsState = {
  isUserSettingsLoaded: false,
  settings: <UserAppData>{},
};

export const defaultPerformanceData: PerformanceSettings = {
  performanceLevel: 'Default',
  useCaching: false,
  isSkip: false,
  isKeepCaching: false,
  cacheDuration: 500
};
const defaultData: { canvasSettings: CanvasSettings, performanceSettings: PerformanceSettings } = {
  canvasSettings: {
    verticalLength: '',
    adderValue: 0,
    showOnCanvas: true,
    showSegmentLength: SegmentLengths.showWhenSelected,
    showVerticalLength: VerticalLengths.showAlways,
    polarSettings: {
      polarCountEnabled: false,
      angleInterval: 45,
    }
  },
  performanceSettings: defaultPerformanceData
}

const sharedSettingsReducer = createReducer(
  initialState,
  on(SharedSettingsActions.SaveUserSettingsSuccess, (state: SettingsState, action) => ({
    ...state,
    settings: action.payload
  })),

  on(SharedSettingsActions.LoadUserSettingsSuccess, (state: SettingsState, action) => {
    if (action.payload) {
      action.payload.canvasSettings.showSegmentLength = action.payload.canvasSettings.showSegmentLength ?? defaultData.canvasSettings.showSegmentLength;
      action.payload.canvasSettings.showVerticalLength = action.payload.canvasSettings.showVerticalLength ?? defaultData.canvasSettings.showVerticalLength;
    }
    return {
      ...state,
      settings: action.payload ?? defaultData,
      isUserSettingsLoaded: true
    }
  }),

  on(SharedSettingsActions.LoadUserSettingsFailure, (state: SettingsState, action) => ({
    ...state,
    settings: defaultData,
    isUserSettingsLoaded: true
  }))
);

export function reducer(state: SettingsState | undefined, action: Action) {
  return sharedSettingsReducer(state, action);
}
