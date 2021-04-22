import Selector from './selector';

describe('Selector', () => {
  describe('getGroupByObject()', function () {
    beforeEach(function () {
      spyOn(Selector, 'getObjectGroup');
    });

    it('should return object group for object with groupId', function () {
      const group = [];
      (Selector.getObjectGroup as jasmine.Spy).and.callFake(() => group);

      const result = Selector.getGroupByObject({ groupId: 'gid' });

      expect(Selector.getObjectGroup).toHaveBeenCalledWith('gid');
      expect(result).toBe(group);
    });

    it('should return array with the object itself', function () {
      const group = [];
      (Selector.getObjectGroup as jasmine.Spy).and.callFake(() => group);

      const obj = { groupId: null };
      const result = Selector.getGroupByObject(obj);

      expect(Selector.getObjectGroup).not.toHaveBeenCalledWith();
      expect(result).toEqual([obj]);
      expect(result[0]).toBe(obj);
    });
  });
});
