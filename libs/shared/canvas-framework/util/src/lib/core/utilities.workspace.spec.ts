import { AnnotationObjectInfo, AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import AnnotationsHelper from '../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Calculate from './calculate';
import Selector from './selector';
import WorkspaceUtil from './utilities.workspace';

describe('WorkspaceUtil', () => {
  let workspace: any;
  let workspaceUtil: WorkspaceUtil;
  let annotationObjectInfo: AnnotationObjectInfo;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOn(annotationObjectInfo, 'getAbsoluteCoords').and.returnValue({ left: 34, top: 56 });
    spyOn(annotationObjectInfo, 'getAbsoluteCoordsOffset').and.returnValue({ left: 78, top: 91 });

    workspaceUtil = new WorkspaceUtil(annotationObjectInfo);

    workspace = AnnotationsHelper.generatePolygonWorkspace();
  });

  describe('getDetailScale', () => {
    it('should return falsy detailScaleMultiplier if are not workspaces', () => {
      // see MANTA-2858, HON-8654
      ActiveCanvas.canvas = <any>{ getObjects: jasmine.createSpy().and.returnValue([]) };
      const detailScale = workspaceUtil.getDetailScale({});
      expect(detailScale.detailScaleMultiplier).toBeFalsy();
    });

    it('should return detailScaleMultiplier of workspace if annotation in workspace', () => {
      spyOn(workspaceUtil, 'areAnnotationsInWorkspace').and.returnValue(true);
      spyOn(Calculate, 'getScaleMultiplier').and.returnValue(2.456);

      const polygonWorkspace = AnnotationsHelper.generatePolygonWorkspace() as any;
      polygonWorkspace.detailScale = {
        screenUoM: {},
      };

      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([polygonWorkspace]);

      const detailScale = workspaceUtil.getDetailScale({});

      expect(detailScale.detailScaleMultiplier).toEqual(2.456);
      expect(detailScale.workspaceId).toEqual('test-id');
    });

    it('should return falsy detailScaleMultiplier if the workspace has not detailScale', () => {
      spyOn(workspaceUtil, 'areAnnotationsInWorkspace').and.returnValue(true);
      const polygonWorkspace = AnnotationsHelper.generatePolygonWorkspace() as any;

      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([polygonWorkspace]);

      const detailScale = workspaceUtil.getDetailScale({});
      expect(detailScale.detailScaleMultiplier).toBeFalsy();
      expect(detailScale.workspaceId).toBeFalsy();
    });

    it('should return falsy detailScaleMultiplier if annotations are not in workspace', () => {
      const polygonWorkspace = AnnotationsHelper.generatePolygonWorkspace() as any;

      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([polygonWorkspace]);

      const detailScale = workspaceUtil.getDetailScale({});
      expect(detailScale.detailScaleMultiplier).toBeFalsy();
      expect(detailScale.workspaceId).toBeFalsy();
    });
  });

  describe('areAnnotationsInWorkspace()', function () {
    it('should return false if annotations are outside of polygon', function () {
      const areInside = workspaceUtil.areAnnotationsInWorkspace(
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

      (annotationObjectInfo.getAbsoluteCoords as jasmine.Spy).and.callFake((annotation) => {
        return { left: annotation.left, top: annotation.top };
      });

      const areInside = workspaceUtil.areAnnotationsInWorkspace(annotations, workspace);
      expect(areInside).toBe(true);
    });

    it('should return true if points are inside of polygon', function () {
      const annotations = AnnotationsHelper.generateAnnotationObjects_connectedLine(2);
      annotations.forEach(function (ann, index) {
        ann.left = index + 550;
        ann.top = 450;
      });

      (annotationObjectInfo.getAbsoluteCoords as jasmine.Spy).and.callFake((annotation) => {
        return { left: annotation.left, top: annotation.top };
      });
      const isPointInPolygonSpy = spyOn(Calculate, 'isPointInPolygon').and.returnValue(true);
      const areInside = workspaceUtil.areAnnotationsInWorkspace(annotations, workspace);

      expect(areInside).toBe(true);
      expect(isPointInPolygonSpy).toHaveBeenCalled();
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

      (annotationObjectInfo.getAbsoluteCoords as jasmine.Spy).and.callFake((annotation) => {
        return { left: annotation.left, top: annotation.top };
      });

      const areInside = workspaceUtil.areAnnotationsInWorkspace(annotations, workspace);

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

      const areInside = workspaceUtil.areAnnotationsInWorkspace(annotations, workspace);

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
      const areInside = workspaceUtil.areAnnotationsInWorkspace(annotations, workspace);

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

      const areInside = workspaceUtil.areAnnotationsInWorkspace(annotations, workspace);

      expect(areInside).toBe(false);
    });

    it('should return true if the circle is in rectangle workspace', () => {
      workspace = AnnotationsHelper.generateRectangleWorkspace();
      const circle = AnnotationsHelper.generateAnnotationObjects_circles(1);

      circle.forEach((a) => {
        a.left = 150;
        a.top = 150;
      });

      (annotationObjectInfo.getAbsoluteCoords as jasmine.Spy).and.callFake((annotation) => {
        return { left: annotation.left, top: annotation.top };
      });

      const areInside = workspaceUtil.areAnnotationsInWorkspace(circle, workspace);

      expect(areInside).toBe(true);
    });

    it('should return false for an empty annotations list', () => {
      const areInside = workspaceUtil.areAnnotationsInWorkspace([], workspace);
      expect(areInside).toBeFalsy();
    });
  });

  describe('getCollidingObjects()', () => {
    it('should return empty list if are not annotations on canvas', () => {
      const collidingObjects = workspaceUtil.getCollidingObjects(workspace);

      expect(collidingObjects).toEqual([]);
    });

    it('should return empty list if annotations are not in workspace', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects_connectedLine(3);
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(annotations);

      spyOn(workspaceUtil, 'areAnnotationsInWorkspace').and.returnValue(false);

      const collidingObjects = workspaceUtil.getCollidingObjects(workspace);

      expect(collidingObjects).toEqual([]);
    });

    it('should return annotations which are not in workspace', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects_connectedLine(3);
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(annotations);

      spyOn(workspaceUtil, 'areAnnotationsInWorkspace').and.returnValue(true);

      const collidingObjects = workspaceUtil.getCollidingObjects(workspace);

      expect(collidingObjects).toEqual(annotations);
    });
  });

  describe('setObjectsWorkspace()', () => {
    beforeEach(() => {
      spyOn(workspaceUtil, 'updateAnnotationsScale');
    });

    it('should not set workspace scale on annotations if are not workspaces on canvas - set quantities with drawing scale', () => {
      const circles = AnnotationsHelper.generateAnnotationObjects_circles(2);
      workspaceUtil.setObjectsWorkspace(circles);

      circles.forEach((circle) => {
        expect(circle.workspaceId).toBeFalsy();
      });

      expect(workspaceUtil.updateAnnotationsScale).toHaveBeenCalledWith(circles, undefined);
    });

    it('should set workspace scale on annotations if annotations are in workspace', () => {
      const detailScale = {
        screenUom: {},
      };

      workspace.detailScale = detailScale;

      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([workspace]);

      spyOn(workspaceUtil, 'areAnnotationsInWorkspace').and.returnValue(true);

      const circles = AnnotationsHelper.generateAnnotationObjects_circles(2);
      workspaceUtil.setObjectsWorkspace(circles);

      circles.forEach((circle) => {
        expect(circle.workspaceId).toEqual(workspace.id);
      });

      expect(workspaceUtil.updateAnnotationsScale).toHaveBeenCalledWith(circles, detailScale);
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
      const updatedConnectedLine = workspaceUtil.updateAnnotationsScale(connectedLine, {});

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
      const updatedDimensions = workspaceUtil.updateAnnotationsScale(dimensions, {});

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
      const updatedPolygons = workspaceUtil.updateAnnotationsScale([polygon], {});

      updatedPolygons.forEach((pol) => {
        expect(Calculate.setAndRenderPolygonArea).toHaveBeenCalledWith(pol, false);
        expect(Calculate.setAndRenderPolygonPerimeter).toHaveBeenCalledWith(pol, false);
      });

      const areaAnnotation = AnnotationsHelper.generateAnnotationObject({
        groupType: AnnotationsConstants.GROUP_TYPE.areaAnnotation,
      });
      const updatedAreas = workspaceUtil.updateAnnotationsScale([areaAnnotation], {});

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
      const updatedRectangles = workspaceUtil.updateAnnotationsScale([rectangle], {});

      updatedRectangles.forEach((rectangle) => {
        expect(Calculate.setRectangleDimensions).toHaveBeenCalledWith(rectangle, rectangle.width, rectangle.height);
      });

      const rectangleWorkspace = AnnotationsHelper.generateRectangleWorkspace();
      const updatedRectanglesWorkspace = workspaceUtil.updateAnnotationsScale([rectangleWorkspace], {});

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
      const updatedCircles = workspaceUtil.updateAnnotationsScale(circles, {});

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

      const updatedAnnotations = workspaceUtil.updateAnnotationsScale([annotation], {});

      updatedAnnotations.forEach((ann) => {
        expect(ann.updateDecorations).toHaveBeenCalledWith(true);
      });
    });
  });

  describe('updateWorkspaceOnObjects()', () => {
    beforeEach(() => {
      spyOn(workspaceUtil, 'setObjectsWorkspace');
      spyOn(workspaceUtil, 'updateAnnotationsScale');
    });

    it('should set workspace detailScaleMultiplier on non-workspace modified annotations', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects_connectedLine(2);
      const modifiedAnnotations = workspaceUtil.updateWorkspaceOnObjects(annotations);

      expect(workspaceUtil.setObjectsWorkspace).toHaveBeenCalledWith(annotations);

      expect(modifiedAnnotations).toEqual(modifiedAnnotations);
    });

    it('should set workspace scale on colliding annotations when modify a workspace', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects_connectedLine(2);

      annotations.forEach((ann) => {
        expect(ann.workspaceId).toBeFalsy;
      });

      spyOn(Selector, 'getAnnotationsByWorkspaceId').and.returnValue([]);
      spyOn(workspaceUtil, 'getCollidingObjects').and.returnValue(annotations);

      const modifiedAnnotations = workspaceUtil.updateWorkspaceOnObjects([workspace]);

      annotations.forEach((ann) => {
        expect(ann.workspaceId).toEqual(workspace.id);
      });

      expect(workspaceUtil.updateAnnotationsScale).toHaveBeenCalledWith(annotations, workspace.detailScale);

      expect([...modifiedAnnotations]).toEqual([workspace].concat(annotations));
    });

    it('should set workspace once if it is colliding with annotations when modify it', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects_connectedLine(2);

      annotations.forEach((ann) => {
        expect(ann.workspaceId).toBeFalsy;
      });

      spyOn(Selector, 'getAnnotationsByWorkspaceId').and.returnValue([]);
      spyOn(workspaceUtil, 'getCollidingObjects').and.returnValue([workspace, ...annotations]);

      const modifiedAnnotations = workspaceUtil.updateWorkspaceOnObjects([workspace]);

      annotations.forEach((ann) => {
        expect(ann.workspaceId).toEqual(workspace.id);
      });

      expect(workspaceUtil.updateAnnotationsScale).toHaveBeenCalledWith(annotations, workspace.detailScale);

      expect([...modifiedAnnotations]).toEqual([workspace].concat(annotations));
    });

    it('should reset workspace detailsScale for outside workspace annotations when modify a workspace', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects_connectedLine(2);

      annotations.forEach((ann) => {
        ann.workspaceId = 'workspace_Id';
      });

      spyOn(Selector, 'getAnnotationsByWorkspaceId').and.returnValue(annotations);
      spyOn(workspaceUtil, 'getCollidingObjects').and.returnValue([]);

      const modifiedAnnotations = workspaceUtil.updateWorkspaceOnObjects([workspace]);

      annotations.forEach((ann) => {
        expect(ann.workspaceId).toEqual(null);
      });

      expect(workspaceUtil.updateAnnotationsScale).toHaveBeenCalledWith(annotations, null);

      expect([...modifiedAnnotations]).toEqual([workspace].concat(annotations));
    });

    it('should not update detailScaleMultiplier for workspace annotations when modify a workspace', () => {
      const rectangleWorkspace = AnnotationsHelper.generateRectangleWorkspace() as any;

      workspace.detailScale = {};

      spyOn(Selector, 'getAnnotationsByWorkspaceId').and.returnValue([]);
      spyOn(workspaceUtil, 'getCollidingObjects').and.returnValue([rectangleWorkspace]);

      const modifiedAnnotations = workspaceUtil.updateWorkspaceOnObjects([workspace]);

      expect([...modifiedAnnotations]).toEqual([workspace, rectangleWorkspace]);
      expect(workspaceUtil.updateAnnotationsScale).toHaveBeenCalledWith([], {});
      expect(workspaceUtil.updateAnnotationsScale).toHaveBeenCalledWith([], null);
    });
  });

  describe('getWorkspaceForAnnotation', () => {
    it('should return undefined if are not workspaces on active canvas', () => {
      const workspace = workspaceUtil.getWorkspaceForAnnotation({} as fabric.Object);

      expect(workspace).toBeFalsy();
    });

    it('should return undefined if the annotation is not inside of workspaces', () => {
      const polygonWorkspace = AnnotationsHelper.generatePolygonWorkspace() as any;
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([polygonWorkspace]);

      spyOn(workspaceUtil, 'areAnnotationsInWorkspace').and.returnValue(false);

      const workspace = workspaceUtil.getWorkspaceForAnnotation({} as fabric.Object);

      expect(workspace).toBeFalsy();
    });

    it('should return workspace if the annotation is inside of workspace', () => {
      const polygonWorkspace = AnnotationsHelper.generatePolygonWorkspace() as any;
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([polygonWorkspace]);

      spyOn(workspaceUtil, 'areAnnotationsInWorkspace').and.returnValue(true);

      const workspace = workspaceUtil.getWorkspaceForAnnotation({} as fabric.Object);

      expect(workspace).toEqual(polygonWorkspace);
    });
  });
});
