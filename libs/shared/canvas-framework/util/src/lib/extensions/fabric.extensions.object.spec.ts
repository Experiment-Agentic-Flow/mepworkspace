import { FabricExtensionsObject } from './fabric.extensions.object';

describe('FabricExtensionsObject', () => {
  beforeEach(() => {
    FabricExtensionsObject.initialize();
  });

  describe('fabric.Object.prototype.resizeToScale', () => {
    describe('polygon', () => {
      it('should be resized to bounding box', () => {
        const width = 311.745,
          height = 73.2;
        const points = [new fabric.Point(0, 0), new fabric.Point(0, height), new fabric.Point(width, height)];
        const scaleMultiplier = 2,
          strokeWidth = 10;
        const polygon = new fabric.Polygon(points, {
          scaleX: scaleMultiplier,
          scaleY: scaleMultiplier,
          strokeWidth: strokeWidth,
        });
        // add to canvas to generate coords
        new fabric.Canvas(undefined).add(polygon);

        polygon.resizeToScale();

        expect(polygon.width).toEqual(width * scaleMultiplier + strokeWidth);
        expect(polygon.height).toEqual(height * scaleMultiplier + strokeWidth);
      });
    });
  });
});
