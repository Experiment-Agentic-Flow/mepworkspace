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
          }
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
});
