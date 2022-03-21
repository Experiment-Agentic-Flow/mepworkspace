import { KEY_BINDING_ACTION } from '@hcworkspace/data-models/estimate-models';
import { verticalLength } from '@hcworkspace/shared/user-settings/model';
import { defaultPerformanceData, SettingsState } from './user-settings.reducer';
import { userSettingsQuery } from './user-settings.selectors';

describe('SharedUserSettingsDataAccess Selectors', () => {
  let storeState: { userSettings: SettingsState };
  let storeStateNotLoaded;

  beforeEach(() => {
    storeState = {
      userSettings: {
        settings: {
          canvasSettings: {
            verticalLength: verticalLength.adder,
            adderValue: 0,
            showOnCanvas: true,
            polarSettings: {
              polarCountEnabled: false,
              angleInterval: 45,
            },
          },
          performanceSettings: { ...defaultPerformanceData },
        },
      } as SettingsState,
    };
    storeStateNotLoaded = {
      userSettings: {
        settings: null,
      },
    };
  });

  it('getIsUserSettingsLoaded should return the "userSettingsLoaded" status', () => {
    const result = userSettingsQuery.getIsUserSettingsLoaded(storeState);
    expect(result).toBeFalsy();
  });

  it('getCanvasSettings should return the canvasSettings object', () => {
    const result = userSettingsQuery.getCanvasSettings(storeState);
    expect(result).not.toBeNull();
  });

  it('should call getCanvasSettings when user app settings is null or undefined', () => {
    const result = userSettingsQuery.getCanvasSettings(storeStateNotLoaded);
    expect(result).toBeUndefined();
  });

  it('getPolarSettings should return the polarSettings data', () => {
    const result = userSettingsQuery.getPolarSettings(storeState);
    expect(result).not.toBeNull();
  });

  it('should call getPolarSettings when user app settings is null or undefined', () => {
    const result = userSettingsQuery.getPolarSettings(storeStateNotLoaded);
    expect(result).toBeUndefined();
  });

  it('getPerformanceSettings should return default value', () => {
    const result = userSettingsQuery.getPerformanceSettings(storeState);
    expect(result).toEqual(defaultPerformanceData);
  });

  it('getPerformanceSettings should return default value when no performance settings available', () => {
    const currentStoreValue = <any>{
      userSettings: {
        settings: {
          performanceSettings: null,
        },
      },
    };
    const result = userSettingsQuery.getPerformanceSettings(currentStoreValue);
    expect(result).toEqual(defaultPerformanceData);
  });

  it('getPerformanceSettings should return default value when no settings available', () => {
    const currentStoreValue = <any>{
      userSettings: {
        settings: null,
      },
    };
    const result = userSettingsQuery.getPerformanceSettings(currentStoreValue);
    expect(result).toEqual(defaultPerformanceData);
  });

  it('getPerformanceSettings should return a stored Faster perf level', () => {
    const currentStoreValue = <any>{
      userSettings: {
        settings: {
          performanceSettings: {
            performanceLevel: 'Faster',
            useCaching: true,
            isSkip: false,
            isKeepCaching: false,
            cacheDuration: 750,
          },
        },
      },
    };
    const result = userSettingsQuery.getPerformanceSettings(currentStoreValue);
    const expected = <any>{
      performanceLevel: 'Faster',
      useCaching: true,
      isSkip: false,
      isKeepCaching: false,
      cacheDuration: 750,
    };
    expect(result).toEqual(expected);
  });

  it('getPerformanceSettings should return a stored Fastest perf level', () => {
    const currentStoreValue = <any>{
      userSettings: {
        settings: {
          performanceSettings: {
            performanceLevel: 'Fastest',
            useCaching: true,
            isSkip: true,
            isKeepCaching: true,
            cacheDuration: 750,
          },
        },
      },
    };
    const result = userSettingsQuery.getPerformanceSettings(currentStoreValue);
    const expected = <any>{
      performanceLevel: 'Fastest',
      useCaching: true,
      isSkip: true,
      isKeepCaching: true,
      cacheDuration: 750,
    };
    expect(result).toEqual(expected);
  });

  describe('getRenderSettings', () => {
    it('should return custom render settings given custom performance settings', () => {
      storeState.userSettings.settings.performanceSettings = {
        performanceLevel: 'Custom',
        useCaching: true,
        isSkip: true,
        isKeepCaching: true,
        cacheDuration: 1234,
      };
      const result = userSettingsQuery.getRenderSettings(storeState);
      expect(result).toEqual(jasmine.objectContaining({
        useCaching: true,
        isSkip: true,
        isKeepCaching: true,
        cacheDuration: 1234,
      }));
    });
  });

  it('getKeyboardShortcuts should return a stored KeyboardShortcuts', () => {
    storeState.userSettings.settings.keyboardShortcuts = <any>{
      [KEY_BINDING_ACTION.pan]: 'p',
      [KEY_BINDING_ACTION.select]: 's',
      [KEY_BINDING_ACTION.count]: 'c',
      [KEY_BINDING_ACTION.length]: 'l',
      [KEY_BINDING_ACTION.polygon]: 'a',
      [KEY_BINDING_ACTION.search]: 'f',
      [KEY_BINDING_ACTION.disconnect]: 'g',
      [KEY_BINDING_ACTION.uncount]: 'shift',
      [KEY_BINDING_ACTION.polar]: 'ctrl',
      [KEY_BINDING_ACTION.undo]: 'esc',
      [KEY_BINDING_ACTION.copy]: 'ctrl+c',
      [KEY_BINDING_ACTION.paste]: 'ctrl+v',
      [KEY_BINDING_ACTION.fitToWindow]: 'ctrl+0'
    };
    const result = userSettingsQuery.getKeyboardShortcuts(storeState);

    expect(result).toEqual(storeState.userSettings.settings.keyboardShortcuts);
  });
});
