import { createReducer, on, Action } from '@ngrx/store';
import * as SharedSettingsActions from './user-settings.actions';
import { UserAppData, CanvasSettings, PerformanceSettings, SegmentLengths, VerticalLengths, PointTexts } from '@hcworkspace/shared/user-settings/model';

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
    showPointText: PointTexts.showAlways,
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
    let settings
    if (action.payload) {
      settings = {
        ...action.payload,
        canvasSettings: {
          ...action.payload.canvasSettings,
          showSegmentLength: action.payload.canvasSettings.showSegmentLength ?? defaultData.canvasSettings.showSegmentLength,
          showVerticalLength: action.payload.canvasSettings.showVerticalLength ?? defaultData.canvasSettings.showVerticalLength,
          showPointText: action.payload.canvasSettings.showPointText ?? defaultData.canvasSettings.showPointText
        }
      }
    }
    return {
      ...state,
      settings: settings ?? defaultData,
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
