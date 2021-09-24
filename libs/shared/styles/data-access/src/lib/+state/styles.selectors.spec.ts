import { stylesQuery } from './styles.selectors';

describe('Styles Selectors', () => {
  let storeState;
  beforeEach(() => {
    storeState = {
      styles: {
        styles: { test: "12345" },
        stylesLoaded: true
      }
    };
  });

  describe('Styles Selectors', () => {
    it("isStylesLoading() should return the true when loading", () => {
      const result = stylesQuery.isStylesLoaded(storeState);
      expect(result).toEqual(true);
    });

    it("getStyles() should return the scales template", () => {
      const result = stylesQuery.getStyles(storeState);
      expect(result).toEqual({ test: "12345" });
    });
  });

});