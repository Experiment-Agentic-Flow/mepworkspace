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

  it("allScaleCategories() should return the true when loading", () => {
    const result = sharedSettingsQuery.allScaleCategories(storeState);
    expect(result).toEqual(['All', 'cat1', 'cat2']);
  });

  it("allScales() should return all scales", () => {
    const result = sharedSettingsQuery.allScales(storeState);
    expect(result).toEqual([{category: 'cat1'}, {category: 'cat2'}]);
  });

});
