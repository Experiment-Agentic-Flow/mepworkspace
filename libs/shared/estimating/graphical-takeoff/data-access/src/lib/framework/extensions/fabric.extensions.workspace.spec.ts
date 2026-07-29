import { fabric } from 'fabric';
import { setupJestCanvasMock } from 'jest-canvas-mock';
import { FabricExtensionsPolygonWorkspace } from './fabric.extensions.polygon-workspace';
import { FabricExtensionsRect } from './fabric.extensions.rect';
import { FabricExtensionsRectangleWorkspace } from './fabric.extensions.rectangle-workspace';

describe('fabricWorkspaceExtension', () => {
  let canvas: fabric.Canvas;

  const polygonPoints = [
    { x: 0, y: 0 },
    { x: 100, y: 0 },
    { x: 100, y: 100 },
    { x: 0, y: 100 },
  ];

  const createPointerAtLabelCenter = (
    workspace: fabric.RectangleWorkspace | fabric.PolygonWorkspace,
    absolute = false
  ): fabric.Point => {
    const fontSize = Number(workspace.fontSize) || 20;
    const context = fabric.util.createCanvasElement().getContext('2d') as CanvasRenderingContext2D;
    context.font = `${workspace.fontWeight || 'normal'} ${fontSize}px ${workspace.fontFamily || 'Helvetica'}`;
    const labelWidth = context.measureText(workspace.label).width;
    const localCenter = new fabric.Point(
      -workspace.width / 2 + 5 + labelWidth / 2,
      -workspace.height / 2 + 5 + fontSize / 2
    );
    let matrix = workspace.calcTransformMatrix();

    if (!absolute) {
      matrix = fabric.util.multiplyTransformMatrices(canvas.viewportTransform, matrix);
    }

    return fabric.util.transformPoint(localCenter, matrix);
  };

  beforeEach(() => {
    jest.resetAllMocks();
    setupJestCanvasMock();
    new FabricExtensionsRect().initializeExtension();
    FabricExtensionsRectangleWorkspace.initialize(true);
    FabricExtensionsPolygonWorkspace.initialize(true);
    canvas = new fabric.Canvas(null);
  });

  afterEach(() => {
    canvas.dispose();
  });

  describe('border selection', () => {
    it('should preserve the minimum screen tolerance after zooming', () => {
      const workspace = new fabric.RectangleWorkspace({ left: 100, top: 100, width: 200, height: 100, strokeWidth: 2 });
      canvas.add(workspace);
      canvas.setZoom(2);
      canvas.targetFindTolerance = 3;
      const [topLeft, topRight] = workspace.getCoords();
      const topCenterX = (topLeft.x + topRight.x) / 2;

      expect(workspace.containsPoint(new fabric.Point(topCenterX, topLeft.y + 10))).toBe(true);
      expect(workspace.containsPoint(new fabric.Point(topCenterX, topLeft.y + 12))).toBe(false);
    });

    it('should convert screen tolerance to absolute scene coordinates', () => {
      const workspace = new fabric.RectangleWorkspace({ left: 100, top: 100, width: 200, height: 100, strokeWidth: 2 });
      canvas.add(workspace);
      canvas.setZoom(2);
      canvas.targetFindTolerance = 2;
      const [topLeft, topRight] = workspace.getCoords(true);
      const topCenterX = (topLeft.x + topRight.x) / 2;

      expect(workspace.containsPoint(new fabric.Point(topCenterX, topLeft.y + 4), undefined, true)).toBe(true);
      expect(workspace.containsPoint(new fabric.Point(topCenterX, topLeft.y + 6), undefined, true)).toBe(false);
    });

    it('should ignore object scale when the stroke is uniform', () => {
      const workspace = new fabric.RectangleWorkspace({
        left: 100,
        top: 100,
        width: 200,
        height: 100,
        strokeWidth: 10,
        strokeUniform: true,
        scaleX: 4,
        scaleY: 4,
      });
      canvas.add(workspace);
      canvas.setZoom(2);
      const [topLeft, topRight] = workspace.getCoords();
      const topCenterX = (topLeft.x + topRight.x) / 2;

      expect(workspace.containsPoint(new fabric.Point(topCenterX, topLeft.y + 19))).toBe(true);
      expect(workspace.containsPoint(new fabric.Point(topCenterX, topLeft.y + 21))).toBe(false);
    });

    it('should select a rectangular workspace only on its border', () => {
      const workspace = new fabric.RectangleWorkspace({ left: 100, top: 100, width: 200, height: 100 });
      canvas.add(workspace);
      const [topLeft, , , bottomLeft] = workspace.getCoords();
      const borderPoint = new fabric.Point(topLeft.x, (topLeft.y + bottomLeft.y) / 2);

      expect(workspace.containsPoint(borderPoint)).toBe(true);
      expect(workspace.containsPoint(workspace.getCenterPoint())).toBe(false);
    });

    it('should select a polygon workspace only on its border after zooming and panning', () => {
      const workspace = new fabric.PolygonWorkspace(polygonPoints, { left: 50, top: 50, angle: 20 });
      canvas.add(workspace);
      canvas.setViewportTransform([2, 0, 0, 2, 30, 40]);
      const matrix = fabric.util.multiplyTransformMatrices(canvas.viewportTransform, workspace.calcTransformMatrix());
      const transformedPoints = workspace.points
        .slice(0, 2)
        .map((point) =>
          fabric.util.transformPoint(
            new fabric.Point(point.x - workspace.pathOffset.x, point.y - workspace.pathOffset.y),
            matrix
          )
        );
      const borderPoint = new fabric.Point(
        (transformedPoints[0].x + transformedPoints[1].x) / 2,
        (transformedPoints[0].y + transformedPoints[1].y) / 2
      );
      const viewportCenter = fabric.util.transformPoint(workspace.getCenterPoint(), canvas.viewportTransform);

      expect(workspace.containsPoint(borderPoint)).toBe(true);
      expect(workspace.containsPoint(viewportCenter)).toBe(false);
    });
  });

  describe('label selection', () => {
    it('should select a rectangular workspace label', () => {
      const workspace = new fabric.RectangleWorkspace({ width: 200, height: 100, label: 'Detail A' });
      canvas.add(workspace);

      expect(workspace.containsPoint(createPointerAtLabelCenter(workspace))).toBe(true);
    });

    it('should select a transformed polygon workspace label after zooming and panning', () => {
      const workspace = new fabric.PolygonWorkspace(polygonPoints, { angle: 15, label: 'Detail B' });
      canvas.add(workspace);
      canvas.setViewportTransform([2, 0, 0, 2, 30, 40]);

      expect(workspace.containsPoint(createPointerAtLabelCenter(workspace))).toBe(true);
    });

    it('should select a label using absolute coordinates', () => {
      const workspace = new fabric.RectangleWorkspace({ width: 200, height: 100, label: 'Detail A' });
      canvas.add(workspace);
      canvas.setViewportTransform([2, 0, 0, 2, 30, 40]);

      expect(workspace.containsPoint(createPointerAtLabelCenter(workspace, true), undefined, true)).toBe(true);
    });

    it('should not select the workspace interior outside the label', () => {
      const workspace = new fabric.RectangleWorkspace({ width: 200, height: 100, label: 'Detail A' });
      canvas.add(workspace);

      expect(workspace.containsPoint(workspace.getCenterPoint())).toBe(false);
    });

    it('should not select a missing label', () => {
      const workspace = new fabric.RectangleWorkspace({ width: 200, height: 100 });

      expect(workspace.containsPoint(workspace.getCenterPoint())).toBe(false);
    });

    it('should not select a label when the rectangular workspace size is invalid', () => {
      const workspace = new fabric.RectangleWorkspace({ width: 200, height: 100, label: 'Detail A' });
      workspace.isValidSize = () => false;

      expect(workspace.containsPoint(createPointerAtLabelCenter(workspace))).toBe(false);
    });
  });

  describe('workspace targeting', () => {
    it('should target a workspace on either its border or label but not its interior', () => {
      const workspace = new fabric.RectangleWorkspace({ width: 200, height: 100, label: 'Detail A' });
      canvas.add(workspace);
      const [topLeft, topRight] = workspace.getCoords();
      const borderPoint = new fabric.Point((topLeft.x + topRight.x) / 2, topLeft.y);
      const labelPoint = createPointerAtLabelCenter(workspace);
      const interiorPoint = workspace.getCenterPoint();

      expect(workspace.containsPoint(borderPoint)).toBe(true);
      expect(workspace.containsPoint(labelPoint)).toBe(true);
      expect(workspace.containsPoint(interiorPoint)).toBe(false);
    });

    it('should allow Fabric to find an annotation beneath the workspace interior', () => {
      const annotation = new fabric.Circle({ left: 145, top: 145, radius: 5 });
      const workspace = new fabric.RectangleWorkspace({ left: 100, top: 100, width: 200, height: 100 });
      canvas.add(annotation, workspace);
      const pointer = annotation.getCenterPoint();

      const target = (canvas as any)._searchPossibleTargets(canvas.getObjects(), pointer);

      expect(target).toBe(annotation);
    });
  });

  describe('workspace visibility', () => {
    it('should use full-shape containment when the workspace encloses the viewport center', () => {
      const workspace = new fabric.RectangleWorkspace({ left: -500, top: -500, width: 2000, height: 2000 });
      canvas.add(workspace);

      expect(workspace._containsCenterOfCanvas(new fabric.Point(0, 0), new fabric.Point(500, 500))).toBe(true);
    });

    it('should return false when the workspace does not contain the viewport center', () => {
      const workspace = new fabric.RectangleWorkspace({ left: 1000, top: 1000, width: 100, height: 100 });
      canvas.add(workspace);

      expect(workspace._containsCenterOfCanvas(new fabric.Point(0, 0), new fabric.Point(500, 500))).toBe(false);
    });
  });
});
