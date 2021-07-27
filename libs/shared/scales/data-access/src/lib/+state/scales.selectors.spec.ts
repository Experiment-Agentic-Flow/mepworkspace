import { scalesQuery } from './scales.selectors';

describe('Scales Selectors', () => {
  let storeState;
  beforeEach(() => {
    storeState = {
      scales: {
        scales: { test: "12345" },
        scalesLoaded: true
      }
    };
  });

  describe('Scales Selectors', () => {
    it("isScalesLoading() should return the true when loading", () => {
      const result = scalesQuery.isScalesLoaded(storeState);
      expect(result).toEqual(true);
    });

    it("getScales() should return the scales template", () => {
      const result = scalesQuery.getScales(storeState);
      expect(result).toEqual({ test: "12345" });
    });
  });

});
