import { fabric } from 'fabric';
import { FabricExtensionsRect } from '../extensions/fabric.extensions.rect';
import { FabricExtensionsPolygonWorkspace } from '../extensions/fabric.extensions.polygon-workspace';
import { FabricExtensionsRectangleWorkspace } from '../extensions/fabric.extensions.rectangle-workspace';
import {
  distancePointToSegment,
  getWorkspaceHitTolerance,
  isPointOnWorkspaceBorder,
  isPointOnWorkspaceLabel,
  isPointOnWorkspaceSelectionTarget,
} from './workspace-selection.util';

describe('workspace-selection.util', () => {
  let canvas: fabric.Canvas;

  beforeEach(() => {
    new FabricExtensionsRect().initializeExtension();
    FabricExtensionsRectangleWorkspace.initialize(true);
    FabricExtensionsPolygonWorkspace.initialize(true);
    canvas = new fabric.Canvas(null);
  });

  afterEach(() => {
    canvas.dispose();
  });

  describe('distancePointToSegment()', () => {
    it('should return distance to segment endpoint when projection is outside segment', () => {
      const result = distancePointToSegment(0, 0, 10, 0, 20, 0);

      expect(result).toBe(10);
    });

    it('should return perpendicular distance when projection falls on segment', () => {
      const result = distancePointToSegment(10, 5, 0, 0, 20, 0);

      expect(result).toBe(5);
    });

    it('should return point distance when segment is a point', () => {
      const result = distancePointToSegment(3, 4, 0, 0, 0, 0);

      expect(result).toBe(5);
    });
  });

  describe('getWorkspaceHitTolerance()', () => {
    it('should include stroke width, minimum tolerance, and canvas tolerance', () => {
      const object = {
        strokeWidth: 4,
        getObjectScaling: () => ({ scaleX: 1, scaleY: 1 }),
        canvas: { getZoom: () => 1, targetFindTolerance: 2 },
      } as fabric.Object;

      expect(getWorkspaceHitTolerance(object)).toBe(10);
    });
  });

  describe('isPointOnWorkspaceBorder()', () => {
    it('should return false when clicking inside a rectangular workspace', () => {
      const workspace = new fabric.RectangleWorkspace({
        left: 100,
        top: 100,
        width: 200,
        height: 100,
        strokeWidth: 2,
      });
      canvas.add(workspace);
      workspace.setCoords();

      expect(isPointOnWorkspaceBorder(workspace, workspace.getCenterPoint())).toBe(false);
    });

    it('should return true when clicking on a rectangular workspace border', () => {
      const workspace = new fabric.RectangleWorkspace({
        left: 100,
        top: 100,
        width: 200,
        height: 100,
        strokeWidth: 2,
      });
      canvas.add(workspace);
      workspace.setCoords();

      const [tl, , , bl] = workspace.getCoords(false, false);
      const leftEdgePoint = new fabric.Point(tl.x, (tl.y + bl.y) / 2);

      expect(isPointOnWorkspaceBorder(workspace, leftEdgePoint)).toBe(true);
    });

    it('should return false when clicking inside a polygon workspace', () => {
      const workspace = new fabric.PolygonWorkspace(
        [
          { x: 0, y: 0 },
          { x: 100, y: 0 },
          { x: 100, y: 100 },
          { x: 0, y: 100 },
        ],
        {
          left: 50,
          top: 50,
          strokeWidth: 2,
        }
      );
      canvas.add(workspace);
      workspace.setCoords();

      expect(isPointOnWorkspaceBorder(workspace, workspace.getCenterPoint())).toBe(false);
    });

    it('should return true when clicking on a polygon workspace border', () => {
      const workspace = new fabric.PolygonWorkspace(
        [
          { x: 0, y: 0 },
          { x: 100, y: 0 },
          { x: 100, y: 100 },
          { x: 0, y: 100 },
        ],
        {
          left: 50,
          top: 50,
          strokeWidth: 2,
        }
      );
      canvas.add(workspace);
      workspace.setCoords();

      const center = workspace.getCenterPoint();
      const [tl] = workspace.getCoords(false, false);
      const topEdgePoint = new fabric.Point(center.x, tl.y);

      expect(isPointOnWorkspaceBorder(workspace, topEdgePoint)).toBe(true);
    });
  });

  describe('isPointOnWorkspaceLabel()', () => {
    function getLabelCenterPoint(workspace: fabric.RectangleWorkspace | fabric.PolygonWorkspace): fabric.Point {
      const fontSize = Number(workspace.fontSize) || 20;
      const canvasElement = fabric.util.createCanvasElement();
      const context = canvasElement.getContext('2d') as CanvasRenderingContext2D;
      context.font = `${workspace.fontWeight || 'normal'} ${fontSize}px ${workspace.fontFamily || 'Helvetica'}`;
      const labelWidth = context.measureText(workspace.label).width;
      const localCenter = new fabric.Point(
        -workspace.width / 2 + 5 + labelWidth / 2,
        -workspace.height / 2 + 5 + fontSize / 2
      );

      return fabric.util.transformPoint(localCenter, workspace.calcTransformMatrix());
    }

    it('should return true when clicking on a rectangular workspace label', () => {
      const workspace = new fabric.RectangleWorkspace({
        left: 100,
        top: 100,
        width: 200,
        height: 100,
        strokeWidth: 2,
        label: 'Detail A',
      });
      canvas.add(workspace);
      workspace.setCoords();

      expect(isPointOnWorkspaceLabel(workspace, getLabelCenterPoint(workspace))).toBe(true);
    });

    it('should return true when clicking on a polygon workspace label', () => {
      const workspace = new fabric.PolygonWorkspace(
        [
          { x: 0, y: 0 },
          { x: 100, y: 0 },
          { x: 100, y: 100 },
          { x: 0, y: 100 },
        ],
        {
          left: 50,
          top: 50,
          strokeWidth: 2,
          label: 'Detail B',
        }
      );
      canvas.add(workspace);
      workspace.setCoords();

      expect(isPointOnWorkspaceLabel(workspace, getLabelCenterPoint(workspace))).toBe(true);
    });

    it('should return false when clicking inside workspace but outside label', () => {
      const workspace = new fabric.RectangleWorkspace({
        left: 100,
        top: 100,
        width: 200,
        height: 100,
        strokeWidth: 2,
        label: 'Detail A',
      });
      canvas.add(workspace);
      workspace.setCoords();

      expect(isPointOnWorkspaceLabel(workspace, workspace.getCenterPoint())).toBe(false);
    });
  });

  describe('isPointOnWorkspaceSelectionTarget()', () => {
    it('should return true when clicking on label without selecting interior area', () => {
      const workspace = new fabric.RectangleWorkspace({
        left: 100,
        top: 100,
        width: 200,
        height: 100,
        strokeWidth: 2,
        label: 'Detail A',
      });
      canvas.add(workspace);
      workspace.setCoords();

      const fontSize = Number(workspace.fontSize) || 20;
      const canvasElement = fabric.util.createCanvasElement();
      const context = canvasElement.getContext('2d') as CanvasRenderingContext2D;
      context.font = `${workspace.fontWeight || 'normal'} ${fontSize}px ${workspace.fontFamily || 'Helvetica'}`;
      const labelWidth = context.measureText(workspace.label).width;
      const labelPoint = fabric.util.transformPoint(
        new fabric.Point(-workspace.width / 2 + 5 + labelWidth / 2, -workspace.height / 2 + 5 + fontSize / 2),
        workspace.calcTransformMatrix()
      );

      expect(isPointOnWorkspaceSelectionTarget(workspace, labelPoint)).toBe(true);
      expect(isPointOnWorkspaceSelectionTarget(workspace, workspace.getCenterPoint())).toBe(false);
    });
  });

  describe('workspaceSelectionExtension', () => {
    it('should not intersect marquee selection unless fully contained', () => {
      const workspace = new fabric.RectangleWorkspace({
        left: 100,
        top: 100,
        width: 200,
        height: 100,
      });
      canvas.add(workspace);

      expect(
        workspace.intersectsWithRect(new fabric.Point(0, 0), new fabric.Point(150, 150), true)
      ).toBe(false);
    });

    it('should allow marquee selection when workspace is fully contained', () => {
      const workspace = new fabric.RectangleWorkspace({
        left: 100,
        top: 100,
        width: 200,
        height: 100,
      });
      canvas.add(workspace);
      workspace.setCoords();

      const bounds = workspace.getBoundingRect(true);

      expect(
        workspace.isContainedWithinRect(
          new fabric.Point(bounds.left - 10, bounds.top - 10),
          new fabric.Point(bounds.left + bounds.width + 10, bounds.top + bounds.height + 10),
          true
        )
      ).toBe(true);
    });

    it('should not marquee select workspace when only the label is encompassed', () => {
      const workspace = new fabric.RectangleWorkspace({
        left: 100,
        top: 100,
        width: 200,
        height: 100,
        strokeWidth: 2,
        label: 'Detail A',
      });
      canvas.add(workspace);
      workspace.setCoords();

      const fontSize = Number(workspace.fontSize) || 20;
      const canvasElement = fabric.util.createCanvasElement();
      const context = canvasElement.getContext('2d') as CanvasRenderingContext2D;
      context.font = `${workspace.fontWeight || 'normal'} ${fontSize}px ${workspace.fontFamily || 'Helvetica'}`;
      const labelWidth = context.measureText(workspace.label).width;
      const labelTopLeft = fabric.util.transformPoint(
        new fabric.Point(-workspace.width / 2 + 5, -workspace.height / 2 + 5),
        workspace.calcTransformMatrix()
      );
      const labelBottomRight = fabric.util.transformPoint(
        new fabric.Point(-workspace.width / 2 + 5 + labelWidth, -workspace.height / 2 + 5 + fontSize),
        workspace.calcTransformMatrix()
      );

      expect(
        workspace.isContainedWithinRect(
          new fabric.Point(labelTopLeft.x - 5, labelTopLeft.y - 5),
          new fabric.Point(labelBottomRight.x + 5, labelBottomRight.y + 5),
          true
        )
      ).toBe(false);
      expect(
        workspace.intersectsWithRect(
          new fabric.Point(labelTopLeft.x - 5, labelTopLeft.y - 5),
          new fabric.Point(labelBottomRight.x + 5, labelBottomRight.y + 5),
          true
        )
      ).toBe(false);
    });
  });
});
