import { sharedSettingsQuery } from "./shared-settings.selectors";

describe('SharedSettingsDataAccess Selectors', () => {
  let storeState;
  let storeStateNotLoaded;

  beforeEach(() => {
    storeState = {
      sharedSettings: {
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
      sharedSettings: {
        userAppSettings: null 
      }
    };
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
    expect(result).toBeUndefined();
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
