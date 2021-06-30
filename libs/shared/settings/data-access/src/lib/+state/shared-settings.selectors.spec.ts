import { sharedSettingsQuery } from "./shared-settings.selectors";

describe('SharedSettingsDataAccess Selectors', () => {
  let storeState;

  beforeEach(() => {
    storeState = {
      userSettings: {
        scales: <any> [{category: 'cat1'}, {category: 'cat2'}],
        scalesLoading: true,
        scalesError: null,
      }
    };
  });

  it("isScalesLoading() should return the true when loading", () => {
    const result = sharedSettingsQuery.isScalesLoading(storeState);
    expect(result).toEqual(true );
  });

  it("allScaleCategories() should return unique categories when scales list is available", () => {
    const result = sharedSettingsQuery.allScaleCategories(storeState);
    expect(result).toEqual(['All', 'cat1', 'cat2']);
  });

  it("allScaleCategories() should return empty when scale list is not available", () => {
    storeState.userSettings.scales = null;
    const result = sharedSettingsQuery.allScaleCategories(storeState);
    expect(result).toEqual(['All']);
  });

  it("allScales() should return all scales", () => {
    const result = sharedSettingsQuery.allScales(storeState);
    expect(result).toEqual([{category: 'cat1'}, {category: 'cat2'}]);
  });

});
