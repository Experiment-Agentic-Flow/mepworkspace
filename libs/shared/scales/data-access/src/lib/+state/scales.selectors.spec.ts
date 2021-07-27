import { scalesQuery } from './scales.selectors';

describe('Scales Selectors', () => {
  let storeState, storeNotLoaded;
  beforeEach(() => {
    storeState = {
      scales: {
        scales: { test: "12345" },
        scalesLoaded: true,
        createSuccess: true,
        createError: false
      }
    };
    storeNotLoaded = {
      scales: {
        scales: null,
        scalesLoaded: false,
        createSuccess: false,
        createError: true
      }
    }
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

    it("createdScale() should return the true when loading", () => {
      const result = scalesQuery.createdScale(storeState);
      expect(result).toEqual(true);
    });

    it("createdScaleError() should return the false when loading storeState", () => {
      const result = scalesQuery.createdScaleError(storeState);
      expect(result).toEqual(false);
    });

    it("createdScale() should return the true when storeNotLoaded", () => {
      const result = scalesQuery.createdScale(storeNotLoaded);
      expect(result).toEqual(false);
    });

    it("createdScaleError() should return the true when storeNotLoaded", () => {
      const result = scalesQuery.createdScaleError(storeNotLoaded);
      expect(result).toEqual(true);
    });
  });

});
