import { fabric } from 'fabric';
import { FabricExtensionsRect } from './fabric.extensions.rect';

describe('FabricExtensionsRect', () => {
  beforeEach(() => {
    new FabricExtensionsRect().initializeExtension();
  });

  describe('isValidSize', () => {
    it('should return false if width is smaller than stroke width', () => {
      const rect = new fabric.Rect({
        strokeWidth: 2,
        width: 1,
        height: 100,
      });
      expect(rect.isValidSize()).toBe(false);
    });

    it('should return false if height is smaller than stroke width', () => {
      const rect = new fabric.Rect({
        strokeWidth: 2,
        width: 100,
        height: 1,
      });
      expect(rect.isValidSize()).toBe(false);
    });

    it('should return true if width and height are larger than stroke width', () => {
      const rect = new fabric.Rect({
        strokeWidth: 2,
        width: 10,
        height: 10,
      });
      expect(rect.isValidSize()).toBe(true);
    });

    it('if stroke width is not defined, should return false if width is too small', () => {
      const rect = new fabric.Rect({
        width: 1,
        height: 100,
      });
      expect(rect.isValidSize()).toBe(false);
    });

    it('if stroke width is not defined, should return false if height is too small', () => {
      const rect = new fabric.Rect({
        width: 100,
        height: 1,
      });
      expect(rect.isValidSize()).toBe(false);
    });
  });
});
