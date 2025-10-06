import { AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { FabricExtensionsObject } from './fabric.extensions.object';
import { FabricExtensionsRect } from './fabric.extensions.rect';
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
        new FabricExtensionsRect().initializeExtension();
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

    describe('circle', () => {
      it('should be resized to bounding box', () => {
        const scaleMultiplier = 1;
        const circle = new fabric.Circle({
          scaleX: scaleMultiplier,
          scaleY: scaleMultiplier,
          radius: 12.5,
          type: AnnotationType.circle,
        });
        // add to canvas to generate coords
        new fabric.Canvas(undefined).add(circle);

        circle.resizeToScale();

        expect(circle.radius).toEqual(circle.radius * circle.scaleX);
        expect(circle.scaleX).toEqual(scaleMultiplier);
        expect(circle.scaleY).toEqual(scaleMultiplier);
      });
    });

    describe('linkedView', () => {
      it('should be resized to bounding box', () => {
        const scaleMultiplier = 1;
        const linkedView = new fabric.Circle({
          scaleX: scaleMultiplier,
          scaleY: scaleMultiplier,
          radius: 12.5,
          type: AnnotationType.linkedView,
        });
        // add to canvas to generate coords
        new fabric.Canvas(undefined).add(linkedView);

        linkedView.resizeToScale();

        expect(linkedView.radius).toEqual(linkedView.radius * linkedView.scaleX);
        expect(linkedView.scaleX).toEqual(scaleMultiplier);
        expect(linkedView.scaleY).toEqual(scaleMultiplier);
      });
    });

    describe('rectangleWorkspace', () => {
      it('should be resized to bounding box', () => {
        const width = 85.254,
          height = 2.5,
          scaleMultiplier = 3,
          strokeWidth = 4;
        new FabricExtensionsRect().initializeExtension();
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

  describe('toObject()', () => {
    it('should include properties', () => {
      const propertiesToInclude: string[] = [
        'adder',
        'area',
        'baseFill',
        'baseStroke',
        'baseStrokeDashArray',
        'baseVertexStroke',
        'circleStyle',
        'connectFileId',
        'connectionIds',
        'counted',
        'customDescription',
        'description',
        'detailScale',
        'detailScaleMultiplier',
        'drawingId',
        'elevation',
        'endPoint',
        'groupId',
        'groupType',
        'hidden',
        'id',
        'isIsometric',
        'layerId',
        'length',
        'line1Id',
        'line2Id',
        'lineEnding',
        'linePattern',
        'linkedView',
        'locked',
        'multiDrawingLink',
        'multiPageId',
        'order',
        'ordinal',
        'pointText',
        'pointTextBackground',
        'pointTextColor',
        'rawLength',
        'relatedVertexId',
        'searchId',
        'sourceName',
        'styleId',
        'subJobId',
        'supportHover',
        'svgPath',
        'symbolPointId',
        'systemId',
        'takeoffId',
        'totalIsoLength',
        'userId',
        'userName',
        'version',
        'workspaceId',
      ];

      const fabricObject = new fabric.Object();
      // fabric object should have populated the above properties
      propertiesToInclude.forEach((prop, index) => {
        fabricObject[prop] = 'value' + index;
      });
      const object = fabricObject.toObject();
      const fabricObjectProperties: string[] = Object.keys(object);

      propertiesToInclude.forEach((prop) => {
        expect(fabricObjectProperties.includes(prop)).toEqual(true);
      });
    });
  });
});
