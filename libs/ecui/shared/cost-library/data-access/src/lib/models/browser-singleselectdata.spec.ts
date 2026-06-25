
import { BrowserSingleSelectData } from './browser-singleselectdata';

describe(BrowserSingleSelectData.name, () => {
  describe('should create', () => {
    it('should create BrowserSingleSelectData', () => {
      const bssd = new BrowserSingleSelectData();
      expect(bssd).toBeDefined();
      expect(bssd.showBackButton).toBe(false);
      expect(bssd.showCancelButton).toBe(true);
      expect(bssd.noBrowseForWbsItems).toBe(false);
      expect(bssd.noSearchBar).toBe(false);
    });
  });
});
