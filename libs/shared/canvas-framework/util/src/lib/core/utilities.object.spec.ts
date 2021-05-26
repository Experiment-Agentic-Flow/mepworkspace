import { ObjectUtils } from './utilities.object';

describe('ObjectUtils', () => {
  describe('destroy()', () => {
    beforeEach(() => {
      spyOn(ObjectUtils, 'remove');
    });

    it('should remove decorations if it has decorations', () => {
      const obj = {
        decorations: [{}],
        removeDecorations: jasmine.createSpy('obj.removeDecorations'),
      };
      ObjectUtils.destroy(obj);
      expect(obj.removeDecorations).toHaveBeenCalled();
    });

    it('should not attempt remove decorations if it does not have decorations', () => {
      const obj = {
        removeDecorations: jasmine.createSpy('obj.removeDecorations'),
      };
      ObjectUtils.destroy(obj);
      expect(obj.removeDecorations).not.toHaveBeenCalled();
    });

    it('should remove given object', () => {
      const obj = {
        id: 'testObjectId',
      };
      ObjectUtils.destroy(obj);
      expect(ObjectUtils.remove).toHaveBeenCalledWith(obj);
    });
  });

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
