import { defaultData, defaultKeyboardShortcuts } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { SettingsState, USER_SETTINGS_FEATURE_KEY } from '@hcworkspace/shared/platform/user-settings-data-access';
import { graphicalTakeoffSettingsQuery } from './shared-graphical-takeoff-settings.selectors';

describe('GraphicalTakeoffSettings Selectors', () => {
  let storeState: {
    [USER_SETTINGS_FEATURE_KEY]: SettingsState;
  };

  beforeEach(() => {
    storeState = {
      [USER_SETTINGS_FEATURE_KEY]: {
        isUserSettingsLoaded: true,
        settings: {
          keyboardShortcuts: defaultKeyboardShortcuts,
          canvasSettings: {
            verticalLength: 50,
            showSegmentLength: true,
          },
          performanceSettings: {
            performanceLevel: 'high',
            useCaching: true,
          },
        },
      },
    };
  });

  describe('getGraphicalTakeoffSettings', () => {
    it('should return undefined if user settings are not loaded', () => {
      storeState[USER_SETTINGS_FEATURE_KEY].isUserSettingsLoaded = false;

      const result = graphicalTakeoffSettingsQuery.getGraphicalTakeoffSettings(storeState);

      expect(result).toBeUndefined();
    });

    it('should return default settings if userSettings is null', () => {
      storeState[USER_SETTINGS_FEATURE_KEY].settings = null;

      const result = graphicalTakeoffSettingsQuery.getGraphicalTakeoffSettings(storeState);

      expect(result).toEqual({
        ...defaultData,
        keyboardShortcuts: defaultKeyboardShortcuts,
      });
    });

    it('should return default settings if userSettings is empty', () => {
      storeState[USER_SETTINGS_FEATURE_KEY].settings = {};

      const result = graphicalTakeoffSettingsQuery.getGraphicalTakeoffSettings(storeState);

      expect(result).toEqual({
        ...storeState[USER_SETTINGS_FEATURE_KEY].settings,
        canvasSettings: {
          ...storeState[USER_SETTINGS_FEATURE_KEY].settings.canvasSettings,
          verticalLength: defaultData.canvasSettings.verticalLength,
          showSegmentLength: defaultData.canvasSettings.showSegmentLength,
          showVerticalLength: defaultData.canvasSettings.showVerticalLength,
          showPointText: defaultData.canvasSettings.showPointText,
          adderValue: defaultData.canvasSettings.adderValue,
          showOutline: defaultData.canvasSettings.showOutline,
          outlineColor: defaultData.canvasSettings.outlineColor,
          strokeWidth: defaultData.canvasSettings.strokeWidth,
          polarSettings: defaultData.canvasSettings.polarSettings,
          crossHairEnabled: defaultData.canvasSettings.crossHairEnabled,
          polarModeEnabled: defaultData.canvasSettings.polarModeEnabled,
        },
        keyboardShortcuts: {
          ...defaultKeyboardShortcuts,
        },
        performanceSettings: {
          ...storeState[USER_SETTINGS_FEATURE_KEY].settings.performanceSettings,
          isSkip: defaultData.performanceSettings.isSkip,
          isKeepCaching: defaultData.performanceSettings.isKeepCaching,
          cacheDuration: defaultData.performanceSettings.cacheDuration,
          performanceLevel: defaultData.performanceSettings.performanceLevel,
          useCaching: defaultData.performanceSettings.useCaching,
        },
      });
    });

    it('should merge user settings with default settings', () => {
      storeState[USER_SETTINGS_FEATURE_KEY].settings.keyboardShortcuts.pan = '1';

      const result = graphicalTakeoffSettingsQuery.getGraphicalTakeoffSettings(storeState);

      expect(result).toEqual({
        ...storeState[USER_SETTINGS_FEATURE_KEY].settings,
        canvasSettings: {
          ...storeState[USER_SETTINGS_FEATURE_KEY].settings.canvasSettings,
          verticalLength: 50,
          showSegmentLength: true,
          showVerticalLength: defaultData.canvasSettings.showVerticalLength,
          showPointText: defaultData.canvasSettings.showPointText,
          adderValue: defaultData.canvasSettings.adderValue,
          showOutline: defaultData.canvasSettings.showOutline,
          outlineColor: defaultData.canvasSettings.outlineColor,
          strokeWidth: defaultData.canvasSettings.strokeWidth,
          polarSettings: defaultData.canvasSettings.polarSettings,
          crossHairEnabled: defaultData.canvasSettings.crossHairEnabled,
          polarModeEnabled: defaultData.canvasSettings.polarModeEnabled,
        },
        keyboardShortcuts: {
          ...defaultKeyboardShortcuts,
          pan: '1',
        },
        performanceSettings: {
          ...storeState[USER_SETTINGS_FEATURE_KEY].settings.performanceSettings,
          isSkip: defaultData.performanceSettings.isSkip,
          isKeepCaching: defaultData.performanceSettings.isKeepCaching,
          cacheDuration: defaultData.performanceSettings.cacheDuration,
          performanceLevel: 'high',
          useCaching: true,
        },
      });
    });
  });
});
