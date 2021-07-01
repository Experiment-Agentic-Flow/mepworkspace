import { sharedSettingsQuery } from "./shared-settings.selectors";

describe('SharedSettingsDataAccess Selectors', () => {
  let storeState;
  let storeStateNotLoaded;

  beforeEach(() => {
    storeState = {
      settings: {
        scales: <any>[{ category: 'cat1' }, { category: 'cat2' }],
        scalesLoading: true,
        scalesError: null,
        userAppSettings: {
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
      }
    };
    storeStateNotLoaded = {
      settings: {
        userSettings: { canvasSettings: null }
      }
    };
  });

  it("isScalesLoading() should return the true when loading", () => {
    const result = sharedSettingsQuery.isScalesLoading(storeState);
    expect(result).toEqual(true);
  });

  it("allScaleCategories() should return unique categories when scales list is available", () => {
    const result = sharedSettingsQuery.allScaleCategories(storeState);
    expect(result).toEqual(['All', 'cat1', 'cat2']);
  });

  it("allScaleCategories() should return empty when scale list is not available", () => {
    storeState.settings.scales = null;
    const result = sharedSettingsQuery.allScaleCategories(storeState);
    expect(result).toEqual(['All']);
  });

  it("allScales() should return all scales", () => {
    const result = sharedSettingsQuery.allScales(storeState);
    expect(result).toEqual([{ category: 'cat1' }, { category: 'cat2' }]);
  });

  it('getUserAppDataLoaded should return the "userSettingsLoaded" status', () => {
    const result = sharedSettingsQuery.getUserAppDataLoaded(storeState);
    expect(result).toBeFalsy();
  });

  it('getCanvasSettings should return the canvasSettings object', () => {
    const result = sharedSettingsQuery.getCanvasSettings(storeState);
    expect(result).not.toBeNull();
  });

  it('should call getCanvasSettings when user app settings is null or undefined', () => {
    const result = sharedSettingsQuery.getCanvasSettings(storeStateNotLoaded);
    expect(result).toBeNull();
  });

  it('getPolarSettings should return the polarSettings data', () => {
    const result = sharedSettingsQuery.getPolarSettings(storeState);
    expect(result).not.toBeNull();
  });

  it('should call getPolarSettings when user app settings is null or undefined', () => {
    const result = sharedSettingsQuery.getPolarSettings(storeStateNotLoaded);
    expect(result).toBeUndefined();
  });

});
