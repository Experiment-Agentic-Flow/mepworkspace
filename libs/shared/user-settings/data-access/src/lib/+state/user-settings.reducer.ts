import { createReducer, on, Action } from '@ngrx/store';
import * as SharedSettingsActions from './user-settings.actions';
import {
  CanvasSettings,
  PerformanceSettings,
  SegmentLengths,
  VerticalLengths,
  verticalLength,
  PointTexts,
  KeyboardShortcuts,
} from '@hcworkspace/shared-estimating-canvas-user-settings-model';

export const USER_SETTINGS_FEATURE_KEY = 'userSettings';

export interface SettingsState {
  isUserSettingsLoaded: boolean;
  settings: any;
}

export interface SettingsPartialState {
  readonly [USER_SETTINGS_FEATURE_KEY]: SettingsState;
}

export const defaultPerformanceData: PerformanceSettings = {
  performanceLevel: 'Default',
  useCaching: false,
  isSkip: false,
  isKeepCaching: false,
  cacheDuration: 500,
};

const defaultData: {
  canvasSettings: CanvasSettings;
  performanceSettings: PerformanceSettings;
  keyboardShortcuts: KeyboardShortcuts;
} = {
  canvasSettings: {
    verticalLength: verticalLength.adder,
    adderValue: 0,
    showOnCanvas: true,
    showSegmentLength: SegmentLengths.showWhenSelected,
    showVerticalLength: VerticalLengths.showAlways,
    showPointText: PointTexts.showAlways,
    polarSettings: {
      polarCountEnabled: false,
      angleInterval: 45,
    },
    showOutline: true,
    outlineColor: '#fbad26',
    strokeWidth: 3,
  },
  performanceSettings: defaultPerformanceData,
  keyboardShortcuts: null,
};

export const initialState: SettingsState = {
  isUserSettingsLoaded: false,
  settings: defaultData,
};

const sharedSettingsReducer = createReducer(
  initialState,
  on(SharedSettingsActions.SaveUserSettingsSuccess, (state: SettingsState, action) => ({
    ...state,
    settings: action.payload,
  })),

  on(SharedSettingsActions.LoadUserSettingsSuccess, (state: SettingsState, action) => {
    let settings: {};
    if (action.payload) {
      const keyboardShortcuts: KeyboardShortcuts = { ...action.defaultKeyboardShortcuts };
      if (action.payload.keyboardShortcuts) {
        Object.keys(keyboardShortcuts).forEach((key) => {
          const keyboardShortcut = action.payload.keyboardShortcuts[key];
          if (keyboardShortcut) {
            keyboardShortcuts[key] = keyboardShortcut;
          }
        });
      }
      // Note: These default settings related to canvas settings so kept it here itself for now
      // if needed we can move this later
      settings = {
        ...action.payload,
        canvasSettings: {
          ...action.payload.canvasSettings,
          verticalLength: !!action.payload.canvasSettings.verticalLength
            ? action.payload.canvasSettings.verticalLength
            : defaultData.canvasSettings.verticalLength,
          showSegmentLength:
            action.payload.canvasSettings.showSegmentLength ?? defaultData.canvasSettings.showSegmentLength,
          showVerticalLength:
            action.payload.canvasSettings.showVerticalLength ?? defaultData.canvasSettings.showVerticalLength,
          showPointText: action.payload.canvasSettings.showPointText ?? defaultData.canvasSettings.showPointText,
          adderValue: action.payload.canvasSettings.adderValue ?? defaultData.canvasSettings.adderValue,
          showOutline: action.payload.canvasSettings.showOutline ?? defaultData.canvasSettings.showOutline,
          outlineColor: action.payload.canvasSettings.outlineColor ?? defaultData.canvasSettings.outlineColor,
          strokeWidth: action.payload.canvasSettings.strokeWidth ?? defaultData.canvasSettings.strokeWidth,
        },
        keyboardShortcuts,
      };
    }
    return {
      ...state,
      // Keyboard shortcuts are application specific hence we can't add them in defaultData
      settings: settings ?? { ...defaultData, keyboardShortcuts: action.defaultKeyboardShortcuts },
      isUserSettingsLoaded: true,
    };
  }),

  on(SharedSettingsActions.LoadUserSettingsFailure, (state: SettingsState, action) => ({
    ...state,
    settings: { ...defaultData, keyboardShortcuts: action.defaultKeyboardShortcuts },
    isUserSettingsLoaded: true,
  }))
);

export function reducer(state: SettingsState | undefined, action: Action) {
  return sharedSettingsReducer(state, action);
}
