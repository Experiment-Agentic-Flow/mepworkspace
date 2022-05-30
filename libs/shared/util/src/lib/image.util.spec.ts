import { TestBed } from '@angular/core/testing';
import { ImageUtil } from './image.util';

describe('ImageUtil', () => {
  let imageUtil: ImageUtil;

  beforeEach(() => {
    imageUtil = TestBed.inject(ImageUtil);
  });

  describe('loadImage', () => {
    it('should resolve a new image after it was loaded', async () => {
      const img = {
        set onload(value) {
          value();
        },
      } as HTMLImageElement;
      spyOn(window, 'Image').and.callFake(function () {
        return img;
      });

      const result = await imageUtil.loadImage('test-url');

      expect(result).toBe(img);
      expect(result.src).toBe('test-url');
      expect(result.crossOrigin).toBe('anonymous');
    });
  });
});
