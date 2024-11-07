import { ObjectUtils } from './utilities.object';

describe('ObjectUtils', () => {
  describe('getObjectsOfObject()', () => {
    it('should return empty collection when the object is not defined', () => {
      [undefined, null].forEach((obj) => {
        expect(ObjectUtils.getObjectsOfObject(obj)).toEqual([]);
      });
    });

    it('should return the same object on array', () => {
      const obj = [{}];
      expect(ObjectUtils.getObjectsOfObject(obj)).toEqual(obj);
    });

    it('should return the object as array', () => {
      const obj = {};
      expect(ObjectUtils.getObjectsOfObject(obj)).toEqual([obj]);
    });

    it('should return empty array if the "getObjects()" method return undefined and the groupType !== "legend"', () => {
      const obj = {
        groupType: 'notLegend',
        getObjects: () => null,
      };

      expect(ObjectUtils.getObjectsOfObject(obj)).toEqual([]);
    });

    it('should return the collection of the "getObjects()" method', () => {
      const collection = [{ id: 'id_1' }, { id: 'id_2' }];
      const obj = {
        groupType: 'notLegend',
        getObjects: () => collection,
      };

      expect(ObjectUtils.getObjectsOfObject(obj)).toEqual(collection);
    });
  });

  describe('destroy()', () => {
    beforeEach(() => {
      jest.spyOn(ObjectUtils, 'remove');
    });

    it('should remove decorations if it has decorations', () => {
      const obj = {
        decorations: [{}],
        removeDecorations: jest.fn().mockName('obj.removeDecorations'),
      };
      ObjectUtils.destroy(obj);
      expect(obj.removeDecorations).toHaveBeenCalled();
    });

    it('should not attempt remove decorations if it does not have decorations', () => {
      const obj = {
        removeDecorations: jest.fn().mockName('obj.removeDecorations'),
      };
      ObjectUtils.destroy(obj);
      expect(obj.removeDecorations).not.toHaveBeenCalled();
    });

    it('should remove given object', () => {
      const obj = {
        id: 'testObjectId',
      };
      ObjectUtils.destroy(obj);
      expect(ObjectUtils.remove).toHaveBeenCalledWith(obj as any);
    });
  });

  describe('remove()', () => {
    let objToRemove;
    beforeEach(function () {
      objToRemove = {
        canvas: { remove: jest.fn().mockName('obj canvas remove') },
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
      const givenCanvas: any = { remove: jest.fn().mockName('given canvas remove') };

      const result = ObjectUtils.remove(objToRemove, givenCanvas);

      expect(givenCanvas.remove).toHaveBeenCalledWith(objToRemove);
      expect(objToRemove.canvas.remove).not.toHaveBeenCalled();
      expect(result).toBe(givenCanvas);
    });
  });

  describe('generateGuid()', () => {
    it('should have a new guid', () => {
      const guid = ObjectUtils.generateGuid();
      expect(guid).toBeDefined();
      expect(guid.length).toEqual(36);

      const guid2 = ObjectUtils.generateGuid();
      expect(guid2).toBeDefined();
      expect(guid2.length).toEqual(36);

      expect(guid).not.toEqual(guid2);
    });
  });
});
