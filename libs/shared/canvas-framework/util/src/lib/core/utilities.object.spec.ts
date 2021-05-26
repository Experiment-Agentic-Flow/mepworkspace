import { ObjectUtils } from './utilities.object';

describe('ObjectUtils', () => {
  describe('remove()', () => {
    let objToRemove;
    beforeEach(function () {
      objToRemove = {
        canvas: { remove: jasmine.createSpy('obj canvas remove') },
      };
    });

    it('should return falsy if no canvas to remove from', () => {
      delete objToRemove.canvas;
      const result = ObjectUtils.remove(objToRemove);
      expect(result).toBeFalsy();
    });

    it(`remove from object's canvas`, () => {
      const result = ObjectUtils.remove(objToRemove);

      expect(objToRemove.canvas.remove).toHaveBeenCalledWith(objToRemove);
      expect(result).toBe(objToRemove.canvas);
    });

    it(`remove from given canvas`, () => {
      const givenCanvas: any = { remove: jasmine.createSpy('given canvas remove') };

      const result = ObjectUtils.remove(objToRemove, givenCanvas);

      expect(givenCanvas.remove).toHaveBeenCalledWith(objToRemove);
      expect(objToRemove.canvas.remove).not.toHaveBeenCalled();
      expect(result).toBe(givenCanvas);
    });
  });
});
