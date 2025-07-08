import { SplitPanelManagerService } from './split-panel-manager.service';
import { SplitComponent } from 'angular-split';

describe('SplitPanelManagerService', () => {
  let service: SplitPanelManagerService;
  let splitInstance: jest.Mocked<SplitComponent>;

  beforeEach(() => {
    service = new SplitPanelManagerService();
    splitInstance = { setVisibleAreaSizes: jest.fn() } as unknown as jest.Mocked<SplitComponent>;
  });

  describe('togglePanelMaximize', () => {
    it('should maximize panel when not maximized', () => {
      const originalSizes = [40, 60];
      const isMaximized = false;
      const result = service.togglePanelMaximize(splitInstance, isMaximized, originalSizes);
      expect(splitInstance.setVisibleAreaSizes).toHaveBeenCalledWith([0, 100]);
      expect(result).toBe(true);
    });

    it('should restore original sizes when maximized', () => {
      const originalSizes = [40, 60];
      const isMaximized = true;
      const result = service.togglePanelMaximize(splitInstance, isMaximized, originalSizes);
      expect(splitInstance.setVisibleAreaSizes).toHaveBeenCalledWith(originalSizes);
      expect(result).toBe(false);
    });

    it('should not throw if splitInstance is undefined', () => {
      expect(() => service.togglePanelMaximize(undefined as any, false, [40, 60])).not.toThrow();
    });
  });

  describe('getDefaultSizes', () => {
    it('should return a copy of the default sizes', () => {
      const sizes = service.getDefaultSizes();
      expect(sizes).toEqual([50, 50]);
      // Mutate and check original is not affected
      sizes[0] = 0;
      expect(service.getDefaultSizes()).toEqual([50, 50]);
    });
  });
});
