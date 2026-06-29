import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import Calculate from './calculate';
import Selector from './selector';
import WorkspaceUtil from './utilities.workspace';

describe('WorkspaceUtil', () => {
  let workspace: any;
  let workspaceUtil: WorkspaceUtil;
  let annotationObjectInfo: AnnotationObjectInfo;
  let calculate: Calculate;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    jest.spyOn(annotationObjectInfo, 'getAbsoluteCoords').mockReturnValue({ left: 34, top: 56 });
    jest.spyOn(annotationObjectInfo, 'getAbsoluteCoordsOffset').mockReturnValue({ left: 78, top: 91 });
    jest.spyOn(annotationObjectInfo, 'isWorkspace').mockImplementation((annotation) => {
      return annotation.groupType === 'rectangleWorkspace' || annotation.groupType === 'polygonWorkspace'
        ? true
        : false;
    });

    calculate = MockService(Calculate);
    spyOnAllFunctions(calculate);

    workspaceUtil = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: Calculate, useValue: calculate },
      ],
    }).inject(WorkspaceUtil);

    workspace = AnnotationsHelper.generatePolygonWorkspace();
  });

  describe('getDetailScale', () => {
    it('should return falsy detailScaleMultiplier if are not workspaces', () => {
      // see MANTA-2858, HON-8654
      ActiveCanvas.canvas = <any>{ getObjects: jest.fn().mockReturnValue([]) };
      const detailScale = workspaceUtil.getDetailScale({});
      expect(detailScale.detailScaleMultiplier).toBeFalsy();
    });

    it('should return detailScaleMultiplier of workspace if annotation in workspace', () => {
      jest.spyOn(workspaceUtil, 'areAnnotationsInWorkspace').mockReturnValue(true);
      jest.spyOn(calculate, 'getScaleMultiplier').mockReturnValue(2.456);

      const polygonWorkspace = AnnotationsHelper.generatePolygonWorkspace() as any;
      polygonWorkspace.detailScale = {
        screenUoM: {},
      };

      ActiveCanvas.canvas.getObjects = jest.fn().mockReturnValue([polygonWorkspace]);

      const detailScale = workspaceUtil.getDetailScale({});

      expect(detailScale.detailScaleMultiplier).toEqual(2.456);
      expect(detailScale.workspaceId).toEqual('test-id');
    });

    it('should return falsy detailScaleMultiplier if the workspace has not detailScale', () => {
      jest.spyOn(workspaceUtil, 'areAnnotationsInWorkspace').mockReturnValue(true);
      const polygonWorkspace = AnnotationsHelper.generatePolygonWorkspace() as any;

      ActiveCanvas.canvas.getObjects = jest.fn().mockReturnValue([polygonWorkspace]);

      const detailScale = workspaceUtil.getDetailScale({});
      expect(detailScale.detailScaleMultiplier).toBeFalsy();
      expect(detailScale.workspaceId).toBeFalsy();
    });

    it('should return falsy detailScaleMultiplier if annotations are not in workspace', () => {
      const polygonWorkspace = AnnotationsHelper.generatePolygonWorkspace() as any;

      ActiveCanvas.canvas.getObjects = jest.fn().mockReturnValue([polygonWorkspace]);

      const detailScale = workspaceUtil.getDetailScale({});
      expect(detailScale.detailScaleMultiplier).toBeFalsy();
      expect(detailScale.workspaceId).toBeFalsy();
    });
  });

  describe('areAnnotationsInWorkspace()', function () {
    beforeEach(() => {
      jest.spyOn(Calculate, 'isPointInPolygon').mockRestore();
    });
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

      annotationObjectInfo.getAbsoluteCoords = jest.fn().mockImplementation((annotation) => {
        return { left: annotation.left, top: annotation.top };
      });

      const isPointInPolygonSpy = jest.spyOn(Calculate, 'isPointInPolygon').mockReturnValue(true);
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

      annotationObjectInfo.getAbsoluteCoords = jest.fn().mockImplementation((annotation) => {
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

      annotationObjectInfo.getAbsoluteCoords = jest.fn().mockImplementation((annotation) => {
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
      ActiveCanvas.canvas.getObjects = jest.fn().mockReturnValue(annotations);

      jest.spyOn(workspaceUtil, 'areAnnotationsInWorkspace').mockReturnValue(false);

      const collidingObjects = workspaceUtil.getCollidingObjects(workspace);

      expect(collidingObjects).toEqual([]);
    });

    it('should return annotations which are not in workspace', () => {
      const annotations = AnnotationsHelper.generateAnnotationObjects_connectedLine(3);
      ActiveCanvas.canvas.getObjects = jest.fn().mockReturnValue(annotations);

      jest.spyOn(workspaceUtil, 'areAnnotationsInWorkspace').mockReturnValue(true);

      const collidingObjects = workspaceUtil.getCollidingObjects(workspace);

      expect(collidingObjects).toEqual(annotations);
    });
  });

  describe('setObjectsWorkspace()', () => {
    beforeEach(() => {
      jest.spyOn(workspaceUtil, 'updateAnnotationsScale');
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

      ActiveCanvas.canvas.getObjects = jest.fn().mockReturnValue([workspace]);

      jest.spyOn(workspaceUtil, 'areAnnotationsInWorkspace').mockReturnValue(true);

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
      jest.spyOn(calculate, 'getScaleMultiplier').mockReturnValue(23.489);
      calculate.setAndRenderPolygonArea = jest.fn();
      calculate.setAndRenderPolygonPerimeter = jest.fn();
      jest.spyOn(calculate, 'setRectangleDimensions');
    });

    it(`should set dimensions for '${AnnotationGroupType.lengthTakeoff}' and '${AnnotationGroupType.dimension}'`, () => {
      jest.spyOn(calculate, 'getScaledLineLengths').mockReturnValue({ length: 4.123, rawLength: 5.789 });

      const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(2);
      const updatedConnectedLine = workspaceUtil.updateAnnotationsScale(connectedLine, {});

      updatedConnectedLine
        .filter((a) => a.type === 'line')
        .forEach((ann) => {
          expect(ann.detailScaleMultiplier).toEqual(23.489);
          expect(ann.length).toEqual(4.123);
          expect(ann.rawLength).toEqual(5.789);

          expect(calculate.getScaledLineLengths).toHaveBeenCalledWith(ann);
        });

      const dimensions = [
        AnnotationsHelper.generateAnnotationObject({
          type: 'line',
          groupType: AnnotationGroupType.dimension,
        }),
      ];
      const updatedDimensions = workspaceUtil.updateAnnotationsScale(dimensions, {});

      updatedDimensions.forEach((ann) => {
        expect(ann.detailScaleMultiplier).toEqual(23.489);
        expect(ann.length).toEqual(4.123);
        expect(ann.rawLength).toEqual(5.789);

        expect(calculate.getScaledLineLengths).toHaveBeenCalledWith(ann);
      });

      expect(calculate.getScaleMultiplier).toHaveBeenCalledWith({} as Scale);
    });

    it(`should set dimensions for '${AnnotationGroupType.polygon}' and '${AnnotationGroupType.areaTakeoff}'`, () => {
      const polygon = AnnotationsHelper.generateConnectedPolygon();
      const updatedPolygons = workspaceUtil.updateAnnotationsScale([polygon], {});

      updatedPolygons.forEach((pol) => {
        expect(calculate.setAndRenderPolygonArea).toHaveBeenCalledWith(pol, false);
        expect(calculate.setAndRenderPolygonPerimeter).toHaveBeenCalledWith(pol, false);
      });

      const areaAnnotation = AnnotationsHelper.generateAnnotationObject({
        groupType: AnnotationGroupType.areaTakeoff,
      });
      const updatedAreas = workspaceUtil.updateAnnotationsScale([areaAnnotation], {});

      updatedAreas.forEach((area) => {
        expect(calculate.setAndRenderPolygonArea).toHaveBeenCalledWith(area, false);
        expect(calculate.setAndRenderPolygonPerimeter).toHaveBeenCalledWith(area, false);
      });

      expect(calculate.getScaleMultiplier).toHaveBeenCalledWith({} as Scale);
    });

    it(`should set dimensions for '${AnnotationGroupType.rectangle}' and '${AnnotationGroupType.rectangularWorkspace}'`, () => {
      const rectangle = AnnotationsHelper.generateAnnotationObject({
        groupType: AnnotationGroupType.rectangle,
      });
      const updatedRectangles = workspaceUtil.updateAnnotationsScale([rectangle], {});

      updatedRectangles.forEach((rectangle) => {
        expect(calculate.setRectangleDimensions).toHaveBeenCalledWith(rectangle, rectangle.width, rectangle.height);
      });

      const rectangleWorkspace = AnnotationsHelper.generateRectangleWorkspace();
      const updatedRectanglesWorkspace = workspaceUtil.updateAnnotationsScale([rectangleWorkspace], {});

      updatedRectanglesWorkspace.forEach((rectangleWorkspace) => {
        expect(calculate.setRectangleDimensions).toHaveBeenCalledWith(
          rectangleWorkspace,
          rectangleWorkspace.width,
          rectangleWorkspace.height
        );
      });

      expect(calculate.getScaleMultiplier).toHaveBeenCalledWith({} as Scale);
    });

    it(`should set dimensions for '${AnnotationGroupType.circle}'`, () => {
      const circles = AnnotationsHelper.generateAnnotationObjects_circles(2, {
        groupType: AnnotationGroupType.circle,
      });
      const updatedCircles = workspaceUtil.updateAnnotationsScale(circles, {});

      updatedCircles.forEach((circle) => {
        expect(calculate.setCircleDimensions).toHaveBeenCalledWith(circle, circle.radius);
      });

      expect(calculate.getScaleMultiplier).toHaveBeenCalledWith({} as Scale);
    });

    it('should display decorations for annotation', () => {
      const annotation = {
        decorations: [{}],
        updateDecorations: jest.fn().mockName('annotation.updateDecorations'),
      };

      const updatedAnnotations = workspaceUtil.updateAnnotationsScale([annotation], {});

      updatedAnnotations.forEach((ann) => {
        expect(ann.updateDecorations).toHaveBeenCalledWith(true);
      });
    });
  });

  describe('updateWorkspaceOnObjects()', () => {
    beforeEach(() => {
      jest.spyOn(workspaceUtil, 'setObjectsWorkspace').mockImplementation();
      jest.spyOn(workspaceUtil, 'updateAnnotationsScale').mockImplementation();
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

      jest.spyOn(Selector, 'getAnnotationsByWorkspaceId').mockReturnValue([]);
      jest.spyOn(workspaceUtil, 'getCollidingObjects').mockReturnValue(annotations);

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

      jest.spyOn(Selector, 'getAnnotationsByWorkspaceId').mockReturnValue([]);
      jest.spyOn(workspaceUtil, 'getCollidingObjects').mockReturnValue([workspace, ...annotations]);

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

      jest.spyOn(Selector, 'getAnnotationsByWorkspaceId').mockReturnValue(annotations);
      jest.spyOn(workspaceUtil, 'getCollidingObjects').mockReturnValue([]);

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

      jest.spyOn(Selector, 'getAnnotationsByWorkspaceId').mockReturnValue([]);
      jest.spyOn(workspaceUtil, 'getCollidingObjects').mockReturnValue([rectangleWorkspace]);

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
      ActiveCanvas.canvas.getObjects = jest.fn().mockReturnValue([polygonWorkspace]);

      jest.spyOn(workspaceUtil, 'areAnnotationsInWorkspace').mockReturnValue(false);

      const workspace = workspaceUtil.getWorkspaceForAnnotation({} as fabric.Object);

      expect(workspace).toBeFalsy();
    });

    it('should return workspace if the annotation is inside of workspace', () => {
      const polygonWorkspace = AnnotationsHelper.generatePolygonWorkspace() as any;
      ActiveCanvas.canvas.getObjects = jest.fn().mockReturnValue([polygonWorkspace]);

      jest.spyOn(workspaceUtil, 'areAnnotationsInWorkspace').mockReturnValue(true);

      const workspace = workspaceUtil.getWorkspaceForAnnotation({} as fabric.Object);

      expect(workspace).toEqual(polygonWorkspace);
    });
  });

  describe('getWorkspaceByPatternPoint', () => {
    it('should return undefined if there are no workspaces on active canvas', () => {
      jest.spyOn(calculate, 'getCanvasCoordsFromPatternCoords').mockReturnValue({ x: 10, y: 20 });

      const foundWorkspace = workspaceUtil.getWorkspaceByPatternPoint(10, 20);

      expect(foundWorkspace).toBeUndefined();
    });

    it('should return the polygon workspace when the converted point is inside it', () => {
      const polygonWorkspace = AnnotationsHelper.generatePolygonWorkspace() as any;
      ActiveCanvas.canvas.getObjects = jest.fn().mockReturnValue([polygonWorkspace]);
      jest.spyOn(calculate, 'getCanvasCoordsFromPatternCoords').mockReturnValue({ x: 10, y: 20 });
      jest.spyOn(Calculate, 'isPointInPolygon').mockReturnValue(true);

      const foundWorkspace = workspaceUtil.getWorkspaceByPatternPoint(101, 202);

      expect(foundWorkspace).toEqual(polygonWorkspace);
      expect(calculate.getCanvasCoordsFromPatternCoords).toHaveBeenCalledWith(101, 202);
      expect(Calculate.isPointInPolygon).toHaveBeenCalledWith({ x: 10, y: 20 }, polygonWorkspace.points);
    });
  });
});
