import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { Circle } from 'fabric/fabric-impl';
import ActiveCanvas from '../+state/active-canvas';
import AnnotationsHelper from '../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Calculate from './calculate';
import Selector from './selector';
import WorkspaceUtil from './utilities.workspace';

describe('WorkspaceUtil', () => {
  let workspace;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    workspace = AnnotationsHelper.generatePolygonWorkspace();
  });

  describe('areAnnotationsInWorkspace()', function () {
    it('should return false if annotations are outside of polygon', function () {
      const areInside = WorkspaceUtil.areAnnotationsInWorkspace(
        AnnotationsHelper.generateAnnotationObjects_connectedLine(2),
        workspace
      );

      expect(areInside).toBe(false);
    });

    it('should return true if annotations are in workspace', function () {
      const annotations = AnnotationsHelper.generateAnnotationObjects_connectedLine(2);
      annotations.forEach(function (ann, index) {
        ann.left = index + 550;
        ann.top = 450;
      });
      const areInside = WorkspaceUtil.areAnnotationsInWorkspace(annotations, workspace);

      expect(areInside).toBe(true);
    });

    it('should return true if groupType="connectedLine" and first and last point are in polygon', function () {
      const annotations = AnnotationsHelper.generateAnnotationObjects_connectedLine(3);
      annotations.forEach(function (ann, index) {
        ann.left = index + 550;
        ann.top = 450;
      });

      // set the second point to be outside of polygon
      annotations[2].left = 850;
      annotations[2].top = 750;

      const areInside = WorkspaceUtil.areAnnotationsInWorkspace(annotations, workspace);

      expect(areInside).toBe(true);
    });

    it('should return false if groupType="connectedLine" and the last point is outside of polygon', function () {
      const annotations = AnnotationsHelper.generateAnnotationObjects_connectedLine(3);
      annotations.forEach(function (ann, index) {
        ann.left = index + 550;
        ann.top = 450;
      });

      // set the last point to be outside of polygon
      annotations[annotations.length - 1].left = 850;
      annotations[annotations.length - 1].top = 750;

      const areInside = WorkspaceUtil.areAnnotationsInWorkspace(annotations, workspace);

      expect(areInside).toBe(false);
    });

    it('should return false if first point is outside of polygon and second point in polygon', function () {
      const annotations = AnnotationsHelper.generateAnnotationObjects_circles(3);
      annotations.forEach(function (ann, index) {
        if (index > 1) {
          ann.left = index + 550;
          ann.top = 450;
        }
      });
      const areInside = WorkspaceUtil.areAnnotationsInWorkspace(annotations, workspace);

      expect(areInside).toBe(false);
    });

    it('should return false if the first point is in polygon and the last point is outside of polygon', function () {
      const annotations = AnnotationsHelper.generateAnnotationObjects_circles(2);
      annotations.forEach(function (ann, index) {
        ann.left = index + 550;
        ann.top = 450;
      });

      // set the last point outside of polygon
      annotations[annotations.length - 1].left = 850;
      annotations[annotations.length - 1].top = 750;

      const areInside = WorkspaceUtil.areAnnotationsInWorkspace(annotations, workspace);

      expect(areInside).toBe(false);
    });

    it('should return true if the circle is in rectangle workspace', () => {
      workspace = AnnotationsHelper.generateRectangleWorkspace();
      const circle = AnnotationsHelper.generateAnnotationObjects_circles(1);

      circle.forEach((a) => {
        a.left = 150;
        a.top = 150;
      });
      const areInside = WorkspaceUtil.areAnnotationsInWorkspace(circle, workspace);

      expect(areInside).toBe(true);
    });

    it('should return false for an empty annotations list', () => {
      const areInside = WorkspaceUtil.areAnnotationsInWorkspace([], workspace);
      expect(areInside).toBeFalsy();
    });
  });

  describe('getCollidingObjects()', () => {
    it('should return empty list if are not annotations on canvas', () => {
      const collidingObjects = WorkspaceUtil.getCollidingObjects(workspace);

      expect(collidingObjects).toEqual([]);
    });

    it('should return empty list if annotations are not in workspace', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects_connectedLine(3);
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(annotations);

      spyOn(WorkspaceUtil, 'areAnnotationsInWorkspace').and.returnValue(false);

      const collidingObjects = WorkspaceUtil.getCollidingObjects(workspace);

      expect(collidingObjects).toEqual([]);
    });

    it('should return annotations which are not in workspace', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects_connectedLine(3);
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(annotations);

      spyOn(WorkspaceUtil, 'areAnnotationsInWorkspace').and.returnValue(true);

      const collidingObjects = WorkspaceUtil.getCollidingObjects(workspace);

      expect(collidingObjects).toEqual(annotations);
    });
  });

  describe('setObjectsWorkspace()', () => {
    beforeEach(() => {
      spyOn(WorkspaceUtil, 'updateAnnotationsScale');
    });

    it('should not set workspace scale on annotations if are not workspaces on canvas - set quantities with drawing scale', () => {
      const circles = AnnotationsHelper.generateAnnotationObjects_circles(2);
      WorkspaceUtil.setObjectsWorkspace(circles);

      circles.forEach((circle) => {
        expect(circle.workspaceId).toBeFalsy();
      });

      expect(WorkspaceUtil.updateAnnotationsScale).toHaveBeenCalledWith(circles, undefined);
    });

    it('should set workspace scale on annotations if annotations are in workspace', () => {
      const detailScale = {
        screenUom: {},
      };

      workspace.detailScale = detailScale;

      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([workspace]);

      spyOn(WorkspaceUtil, 'areAnnotationsInWorkspace').and.returnValue(true);

      const circles = AnnotationsHelper.generateAnnotationObjects_circles(2);
      WorkspaceUtil.setObjectsWorkspace(circles);

      circles.forEach((circle) => {
        expect(circle.workspaceId).toEqual(workspace.id);
      });

      expect(WorkspaceUtil.updateAnnotationsScale).toHaveBeenCalledWith(circles, detailScale);
    });
  });

  describe('updateAnnotationsScale()', () => {
    beforeEach(() => {
      spyOn(Calculate, 'getScaleMultiplier').and.returnValue(23.489);
      spyOn(Calculate, 'setAndRenderPolygonArea');
      spyOn(Calculate, 'setAndRenderPolygonPerimeter');
      spyOn(Calculate, 'setRectangleDimensions');
      spyOn(Calculate, 'setCircleDimensions');
    });

    it(`should set dimensions for '${AnnotationsConstants.GROUP_TYPE.connectedLine}' and '${AnnotationsConstants.GROUP_TYPE.dimensionLine}'`, () => {
      spyOn(Calculate, 'getScaledLineLengths').and.returnValue({ length: 4.123, rawLength: 5.789 });

      const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(2);
      const updatedConnectedLine = WorkspaceUtil.updateAnnotationsScale(connectedLine, {});

      updatedConnectedLine
        .filter((a) => a.type === 'line')
        .forEach((ann) => {
          expect(ann.detailScaleMultiplier).toEqual(23.489);
          expect(ann.length).toEqual(4.123);
          expect(ann.rawLength).toEqual(5.789);

          expect(Calculate.getScaledLineLengths).toHaveBeenCalledWith(ann);
        });

      const dimensions = [
        AnnotationsHelper.generateAnnotationObject({
          type: 'line',
          groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine,
        }),
      ];
      const updatedDimensions = WorkspaceUtil.updateAnnotationsScale(dimensions, {});

      updatedDimensions.forEach((ann) => {
        expect(ann.detailScaleMultiplier).toEqual(23.489);
        expect(ann.length).toEqual(4.123);
        expect(ann.rawLength).toEqual(5.789);

        expect(Calculate.getScaledLineLengths).toHaveBeenCalledWith(ann);
      });

      expect(Calculate.getScaleMultiplier).toHaveBeenCalledWith({});
    });

    it(`should set dimensions for '${AnnotationsConstants.GROUP_TYPE.connectedPolygon}' and '${AnnotationsConstants.GROUP_TYPE.areaAnnotation}'`, () => {
      const polygon = AnnotationsHelper.generateConnectedPolygon();
      const updatedPolygons = WorkspaceUtil.updateAnnotationsScale([polygon], {});

      updatedPolygons.forEach((pol) => {
        expect(Calculate.setAndRenderPolygonArea).toHaveBeenCalledWith(pol, false);
        expect(Calculate.setAndRenderPolygonPerimeter).toHaveBeenCalledWith(pol, false);
      });

      const areaAnnotation = AnnotationsHelper.generateAnnotationObject({
        groupType: AnnotationsConstants.GROUP_TYPE.areaAnnotation,
      });
      const updatedAreas = WorkspaceUtil.updateAnnotationsScale([areaAnnotation], {});

      updatedAreas.forEach((area) => {
        expect(Calculate.setAndRenderPolygonArea).toHaveBeenCalledWith(area, false);
        expect(Calculate.setAndRenderPolygonPerimeter).toHaveBeenCalledWith(area, false);
      });

      expect(Calculate.getScaleMultiplier).toHaveBeenCalledWith({});
    });

    it(`should set dimensions for '${AnnotationsConstants.GROUP_TYPE.rectangle}' and '${AnnotationsConstants.GROUP_TYPE.rectangleWorkspace}'`, () => {
      const rectangle = AnnotationsHelper.generateAnnotationObject({
        groupType: AnnotationsConstants.GROUP_TYPE.rectangle,
      });
      const updatedRectangles = WorkspaceUtil.updateAnnotationsScale([rectangle], {});

      updatedRectangles.forEach((rectangle) => {
        expect(Calculate.setRectangleDimensions).toHaveBeenCalledWith(rectangle, rectangle.width, rectangle.height);
      });

      const rectangleWorkspace = AnnotationsHelper.generateRectangleWorkspace();
      const updatedRectanglesWorkspace = WorkspaceUtil.updateAnnotationsScale([rectangleWorkspace], {});

      updatedRectanglesWorkspace.forEach((rectangleWorkspace) => {
        expect(Calculate.setRectangleDimensions).toHaveBeenCalledWith(
          rectangleWorkspace,
          rectangleWorkspace.width,
          rectangleWorkspace.height
        );
      });

      expect(Calculate.getScaleMultiplier).toHaveBeenCalledWith({});
    });

    it(`should set dimensions for '${AnnotationsConstants.GROUP_TYPE.circle}'`, () => {
      const circles = AnnotationsHelper.generateAnnotationObjects_circles(2, {
        groupType: AnnotationsConstants.GROUP_TYPE.circle,
      });
      const updatedCircles = WorkspaceUtil.updateAnnotationsScale(circles, {});

      updatedCircles.forEach((circle) => {
        expect(Calculate.setCircleDimensions).toHaveBeenCalledWith(circle, circle.radius);
      });

      expect(Calculate.getScaleMultiplier).toHaveBeenCalledWith({});
    });

    it('should display decorations for annotation', () => {
      const annotation = {
        decorations: [{}],
        updateDecorations: jasmine.createSpy('annotation.updateDecorations'),
      };

      const updatedAnnotations = WorkspaceUtil.updateAnnotationsScale([annotation], {});

      updatedAnnotations.forEach((ann) => {
        expect(ann.updateDecorations).toHaveBeenCalledWith(true);
      });
    });
  });

  describe('updateWorkspaceOnObjects()', () => {
    beforeEach(() => {
      spyOn(WorkspaceUtil, 'setObjectsWorkspace');
      spyOn(WorkspaceUtil, 'updateAnnotationsScale');
    });

    it('should set workspace detailScaleMultiplier on non-workspace modified annotations', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects_connectedLine(2);
      const modifiedAnnotations = WorkspaceUtil.updateWorkspaceOnObjects(annotations);

      expect(WorkspaceUtil.setObjectsWorkspace).toHaveBeenCalledWith(annotations);

      expect(modifiedAnnotations).toEqual(modifiedAnnotations);
    });

    it('should set workspace scale on colliding annotations when modify a workspace', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects_connectedLine(2);

      annotations.forEach((ann) => {
        expect(ann.workspaceId).toBeFalsy;
      });

      spyOn(Selector, 'getAnnotationsByWorkspaceId').and.returnValue([]);
      spyOn(WorkspaceUtil, 'getCollidingObjects').and.returnValue(annotations);

      const modifiedAnnotations = WorkspaceUtil.updateWorkspaceOnObjects([workspace]);

      annotations.forEach((ann) => {
        expect(ann.workspaceId).toEqual(workspace.id);
      });

      expect(WorkspaceUtil.updateAnnotationsScale).toHaveBeenCalledWith(annotations, workspace.detailScale);

      expect([...modifiedAnnotations]).toEqual([workspace].concat(annotations));
    });

    it('should set workspace once if it is colliding with annotations when modify it', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects_connectedLine(2);

      annotations.forEach((ann) => {
        expect(ann.workspaceId).toBeFalsy;
      });

      spyOn(Selector, 'getAnnotationsByWorkspaceId').and.returnValue([]);
      spyOn(WorkspaceUtil, 'getCollidingObjects').and.returnValue([workspace, ...annotations]);

      const modifiedAnnotations = WorkspaceUtil.updateWorkspaceOnObjects([workspace]);

      annotations.forEach((ann) => {
        expect(ann.workspaceId).toEqual(workspace.id);
      });

      expect(WorkspaceUtil.updateAnnotationsScale).toHaveBeenCalledWith(annotations, workspace.detailScale);

      expect([...modifiedAnnotations]).toEqual([workspace].concat(annotations));
    });

    it('should reset workspace detailsScale for outside workspace annotations when modify a workspace', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects_connectedLine(2);

      annotations.forEach((ann) => {
        ann.workspaceId = 'workspace_Id';
      });

      spyOn(Selector, 'getAnnotationsByWorkspaceId').and.returnValue(annotations);
      spyOn(WorkspaceUtil, 'getCollidingObjects').and.returnValue([]);

      const modifiedAnnotations = WorkspaceUtil.updateWorkspaceOnObjects([workspace]);

      annotations.forEach((ann) => {
        expect(ann.workspaceId).toEqual(null);
      });

      expect(WorkspaceUtil.updateAnnotationsScale).toHaveBeenCalledWith(annotations, null);

      expect([...modifiedAnnotations]).toEqual([workspace].concat(annotations));
    });

    it('should not update detailScaleMultiplier for workspace annotations when modify a workspace', () => {
      const rectangleWorkspace = AnnotationsHelper.generateRectangleWorkspace() as any;

      workspace.detailScale = {};

      spyOn(Selector, 'getAnnotationsByWorkspaceId').and.returnValue([]);
      spyOn(WorkspaceUtil, 'getCollidingObjects').and.returnValue([rectangleWorkspace]);

      const modifiedAnnotations = WorkspaceUtil.updateWorkspaceOnObjects([workspace]);

      expect([...modifiedAnnotations]).toEqual([workspace, rectangleWorkspace]);
      expect(WorkspaceUtil.updateAnnotationsScale).toHaveBeenCalledWith([], {});
      expect(WorkspaceUtil.updateAnnotationsScale).toHaveBeenCalledWith([], null);
    });
  });
});
