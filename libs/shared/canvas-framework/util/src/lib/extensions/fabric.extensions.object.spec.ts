import { FabricExtensionsObject } from './fabric.extensions.object';
import { FabricExtensionsRectangleWorkspace } from './fabric.extensions.rectangle-workspace';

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

    describe('rect', () => {
      it('should be resized to bounding box', () => {
        const width = 85.254,
          height = 2.5,
          scaleMultiplier = 3,
          strokeWidth = 4;
        const rect = new fabric.Rect({
          width,
          height,
          scaleX: scaleMultiplier,
          scaleY: scaleMultiplier,
          strokeWidth: strokeWidth,
        });
        // add to canvas to generate coords
        new fabric.Canvas(undefined).add(rect);

        rect.resizeToScale();

        expect(rect.width).toEqual(width * scaleMultiplier + strokeWidth * 2);
        expect(rect.height).toEqual(height * scaleMultiplier + strokeWidth * 2);
      });
    });

    describe('rectangleWorkspace', () => {
      it('should be resized to bounding box', () => {
        const width = 85.254,
          height = 2.5,
          scaleMultiplier = 3,
          strokeWidth = 4;
        FabricExtensionsRectangleWorkspace.initialize(true);
        const rectangleWorkspace = new fabric.RectangleWorkspace({
          width,
          height,
          scaleX: scaleMultiplier,
          scaleY: scaleMultiplier,
          strokeWidth: strokeWidth,
        });
        // add to canvas to generate coords
        new fabric.Canvas(undefined).add(rectangleWorkspace);

        rectangleWorkspace.resizeToScale();

        expect(rectangleWorkspace.width).toEqual(width * scaleMultiplier + strokeWidth * 2);
        expect(rectangleWorkspace.height).toEqual(height * scaleMultiplier + strokeWidth * 2);
      });
    });
  });
});
