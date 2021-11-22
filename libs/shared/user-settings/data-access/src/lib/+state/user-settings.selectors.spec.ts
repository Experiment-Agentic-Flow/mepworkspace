import { defaultPerformanceData } from "./user-settings.reducer";
import { userSettingsQuery } from "./user-settings.selectors";

describe('SharedUserSettingsDataAccess Selectors', () => {
  let storeState;
  let storeStateNotLoaded;

  beforeEach(() => {
    storeState = {
      userSettings: {
        settings: {
          canvasSettings: {
            verticalLength: '',
            adderValue: 0,
            showOnCanvas: true,
            polarSettings: {
              polarCountEnabled: false,
              angleInterval: 45,
            }
          },
          performanceSettings: defaultPerformanceData
        },
      },
    };
    storeStateNotLoaded = {
      userSettings: {
        settings: null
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

  it('getPerformanceSettings should return default value when no settings available', () => {
    const currentStoreValue = <any>{
      userSettings: {
        settings: {
          performanceSettings: null
        }
      }
    };
    const result = userSettingsQuery.getPerformanceSettings(currentStoreValue);
    expect(result).toEqual(defaultPerformanceData);
  });

  it('getPerformanceSettings should return default value for Faster perf level', () => {
    const currentStoreValue = <any>{
      userSettings: {
        settings: {
          performanceSettings: {
            performanceLevel: 'Faster',
            useCaching: false,
            isSkip: false,
            isKeepCaching: false,
            cacheDuration: 500
          }
        }
      }
    };
    const result = userSettingsQuery.getPerformanceSettings(currentStoreValue);
    const expected = <any>{
      performanceLevel: 'Faster',
      useCaching: true,
      isSkip: false,
      isKeepCaching: false,
      cacheDuration: 750
    };
    expect(result).toEqual(expected);
  });

  it('getPerformanceSettings should return default value for Fastest perf level', () => {
    const currentStoreValue = <any>{
      userSettings: {
        settings: {
          performanceSettings: {
            performanceLevel: 'Fastest',
            useCaching: false,
            isSkip: false,
            isKeepCaching: false,
            cacheDuration: 500
          }
        }
      }
    };
    const result = userSettingsQuery.getPerformanceSettings(currentStoreValue);
    const expected = <any>{
      performanceLevel: 'Fastest',
      useCaching: true,
      isSkip: true,
      isKeepCaching: true,
      cacheDuration: 750
    };
    expect(result).toEqual(expected);
  });

});
