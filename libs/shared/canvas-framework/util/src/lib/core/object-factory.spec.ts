import ObjectFactory from './object-factory';

describe('ObjectFactory', () => {
  beforeEach(function () {
    spyOn(fabric, 'Polygon');
  });

  describe('buildPolygon()', function () {
    it('should not define left and top options', function () {
      ObjectFactory.buildPolygon({ left: 0, top: 0 }, [{ x: 1, y: 2 }]);

      const options = ((fabric.Polygon as any) as jasmine.Spy).calls.mostRecent().args[1];
      expect(options.left).not.toBeDefined();
      expect(options.top).not.toBeDefined();
    });
  });
});
