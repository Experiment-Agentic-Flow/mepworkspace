import { TestBed } from "@angular/core/testing";
import { TitleBarMode, TitleBarService } from "./titlebar.service";

describe("TitleBarService", () => {
  describe('general', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const service: TitleBarService = TestBed.inject(TitleBarService);
      expect(service).toBeTruthy();
      service.setTitleBarItem(undefined);
      service.setAllTitleBarItems([]);
      service.selectTitleBarItem("1");
      service.updateTitleBarItemName("1", "name");
      service.titleBarMode = TitleBarMode.Estimate;
      service.clear();
      expect(service.titleBarMode).toBe(TitleBarMode.None);
    });
  });
});
