import { sharedSettingsQuery } from "./shared-settings.selectors";

describe('SharedSettingsDataAccess Selectors', () => {
  let storeState;
  let storeStateNotLoaded;

  beforeEach(() => {
    storeState = {
      settings: {
        userAppAndCustomerData: {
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
        selectedSymbolPointIds: ['1','2'],
        loadedSelectedSymbolPointIds: true,
        loadedupdatedSymbolPointIds: true
      },
    };
    storeStateNotLoaded = {
      settings: {
        userAppAndCustomerData: null 
      },
      selectedSymbolPointIds: null,
      loadedSelectedSymbolPointIds: false,
      loadedupdatedSymbolPointIds: false
    };
  });

  it('getUserAppDataLoaded should return the "userSettingsLoaded" status', () => {
    const result = sharedSettingsQuery.getUserAppAndCustomerDataLoaded(storeState);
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

  it("getSelectedSymbolPointIds should return all selected symbol IDs", () => {
    const result = sharedSettingsQuery.getSelectedSymbolPointIds(storeState);
    expect(result).toEqual(['1','2']);
  });

  it('should call getSelectedSymbolPointIds when all selected symbol IDs are null or undefined', () => {
    const result = sharedSettingsQuery.getSelectedSymbolPointIds(storeStateNotLoaded);
    expect(result).toBeUndefined();
  });

  it("getSelectedSymbolPointIdsStatus should return true", () => {
    const result = sharedSettingsQuery.getSelectedSymbolPointIdsStatus(storeState);
    expect(result).toEqual(true);
  });

  it("updatedSymbolPointIdsStatus should return true", () => {
    const result = sharedSettingsQuery.updatedSymbolPointIdsStatus(storeState);
    expect(result).toEqual(true);
  });

  it("updatedSymbolPointIds should return all updated symbol IDs", () => {
    const result = sharedSettingsQuery.updatedSymbolPointIds(storeState);
    expect(result).toEqual(['1','2']);
  });

  it('should call updatedSymbolPointIds when all updated symbol IDs are null or undefined', () => {
    const result = sharedSettingsQuery.updatedSymbolPointIds(storeStateNotLoaded);
    expect(result).toBeUndefined();
  });

});
