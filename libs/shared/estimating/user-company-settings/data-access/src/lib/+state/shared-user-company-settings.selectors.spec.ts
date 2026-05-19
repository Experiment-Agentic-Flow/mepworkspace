import { defaultData, defaultKeyboardShortcuts } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { SettingsState, USER_SETTINGS_FEATURE_KEY } from '@hcworkspace/shared/platform/user-settings-data-access';
import { sharedUserCompanySettingsQuery } from './shared-user-company-settings.selectors';

describe('UserCompanySettings Selectors', () => {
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

  describe('getUserCompanySettings', () => {
    it('should return default settings if userSettings is null', () => {
      storeState[USER_SETTINGS_FEATURE_KEY].settings = null;

      const result = sharedUserCompanySettingsQuery.getUserCompanySettings(storeState);

      expect(result).toEqual({
        ...defaultData,
        keyboardShortcuts: defaultKeyboardShortcuts,
      });
    });

    it('should use default shortcut if keyboardShortcut is undefined', () => {
      storeState[USER_SETTINGS_FEATURE_KEY].settings.keyboardShortcuts = {
        lineHighlighter: undefined,
      };

      const result = sharedUserCompanySettingsQuery.getUserCompanySettings(storeState);

      expect(result.keyboardShortcuts.lineHighlighter).toEqual(defaultKeyboardShortcuts.lineHighlighter);
    });

    it('should return default settings if userSettings is empty', () => {
      storeState[USER_SETTINGS_FEATURE_KEY].settings = {};

      const result = sharedUserCompanySettingsQuery.getUserCompanySettings(storeState);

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
          unlinkedTakeoffOpacity: defaultData.canvasSettings.unlinkedTakeoffOpacity,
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
        overlaySettings: {
          initialDrawingColor: defaultData.overlaySettings.initialDrawingColor,
          revisedDrawingColor: defaultData.overlaySettings.revisedDrawingColor,
        },
      });
    });

    it('should merge user settings with default settings', () => {
      storeState[USER_SETTINGS_FEATURE_KEY].settings.keyboardShortcuts.pan = {
        key: '1',
        triggerOption: 'pressKeys',
      };

      const result = sharedUserCompanySettingsQuery.getUserCompanySettings(storeState);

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
          unlinkedTakeoffOpacity: defaultData.canvasSettings.unlinkedTakeoffOpacity,
        },
        keyboardShortcuts: {
          ...defaultKeyboardShortcuts,
          pan: { key: '1', triggerOption: 'pressKeys' },
        },
        performanceSettings: {
          ...storeState[USER_SETTINGS_FEATURE_KEY].settings.performanceSettings,
          isSkip: defaultData.performanceSettings.isSkip,
          isKeepCaching: defaultData.performanceSettings.isKeepCaching,
          cacheDuration: defaultData.performanceSettings.cacheDuration,
          performanceLevel: 'high',
          useCaching: true,
        },
        overlaySettings: {
          initialDrawingColor: defaultData.overlaySettings.initialDrawingColor,
          revisedDrawingColor: defaultData.overlaySettings.revisedDrawingColor,
        },
      });
    });

    it('should set only the key property when keyboardShortcut is a string', () => {
      storeState[USER_SETTINGS_FEATURE_KEY].settings.keyboardShortcuts = {
        pan: 'p',
      };

      const result = sharedUserCompanySettingsQuery.getUserCompanySettings(storeState);

      expect(result.keyboardShortcuts.pan.key).toBe('p');

      expect(result.keyboardShortcuts.pan.triggerOption).toBe(defaultKeyboardShortcuts.pan.triggerOption);
    });

    describe('overlaySettings', () => {
      it('should use default initialDrawingColor when overlaySettings is undefined', () => {
        storeState[USER_SETTINGS_FEATURE_KEY].settings = {};

        const result = sharedUserCompanySettingsQuery.getUserCompanySettings(storeState);

        expect(result.overlaySettings.initialDrawingColor).toEqual(defaultData.overlaySettings.initialDrawingColor);
      });

      it('should use default revisedDrawingColor when overlaySettings is undefined', () => {
        storeState[USER_SETTINGS_FEATURE_KEY].settings = {};

        const result = sharedUserCompanySettingsQuery.getUserCompanySettings(storeState);

        expect(result.overlaySettings.revisedDrawingColor).toEqual(defaultData.overlaySettings.revisedDrawingColor);
      });

      it('should use stored initialDrawingColor from settings when present', () => {
        storeState[USER_SETTINGS_FEATURE_KEY].settings.overlaySettings = {
          initialDrawingColor: '#CCCCCC',
          revisedDrawingColor: '#DDDDDD',
        };

        const result = sharedUserCompanySettingsQuery.getUserCompanySettings(storeState);

        expect(result.overlaySettings.initialDrawingColor).toEqual('#CCCCCC');
      });

      it('should use stored revisedDrawingColor from settings when present', () => {
        storeState[USER_SETTINGS_FEATURE_KEY].settings.overlaySettings = {
          initialDrawingColor: '#CCCCCC',
          revisedDrawingColor: '#DDDDDD',
        };

        const result = sharedUserCompanySettingsQuery.getUserCompanySettings(storeState);

        expect(result.overlaySettings.revisedDrawingColor).toEqual('#DDDDDD');
      });
    });
  });

  it('should return default fitToWindow key if it conflicts with actualSize', () => {
    storeState[USER_SETTINGS_FEATURE_KEY].settings.keyboardShortcuts = {
      actualSize: { key: 'ctrl+0' },
      fitToWindow: { key: 'ctrl+0' },
    };
    const result = sharedUserCompanySettingsQuery.getUserCompanySettings(storeState);
    expect(result.keyboardShortcuts.fitToWindow.key).toBe(defaultKeyboardShortcuts.fitToWindow.key);
    expect(result.keyboardShortcuts.actualSize.key).toBe('ctrl+0');
  });
});
