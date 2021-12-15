import { FabricExtensionsPoint } from './fabric.extensions.point';

describe('FabricExtensionsPoint', () => {
  beforeEach(() => {
    FabricExtensionsPoint.initialize();
  });

  it('should allow calls to fabric.Point.moveToLine', () => {
    const point = new fabric.Point(1, 1);
    const moveSpy = spyOn(point, 'moveToLine');
    point.moveToLine(new fabric.Line());
    expect(moveSpy).toHaveBeenCalled();
  });

  it('should return a point on a line given a nearby point', () => {
    const point = new fabric.Point(51, 49);
    const expected = new fabric.Point(50, 50)
    const line = new fabric.Line([0, 0, 100, 100]);
    const result = point.moveToLine(line);
    expect(Math.floor(result.x)).toEqual(expected.x);
    expect(Math.floor(result.y)).toEqual(expected.y);
  });
});
