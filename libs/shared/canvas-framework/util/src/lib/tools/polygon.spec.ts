import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/estimating/annotations/util';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Constants, { MODES } from '../config/constants';
import Calculate from '../core/calculate';
import CallbackInvoker from '../core/callback-invoker';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { PolarUtils } from '../core/utilities.polar';
import WorkspaceUtil from '../core/utilities.workspace';
import { FabricExtensionsPolyVertex } from '../extensions/fabric.extensions.poly-vertex';
import PolygonTool from './polygon';

describe('PolygonTool', () => {
  let addedPolygonOnCanvas;
  let polygonTool: PolygonTool;
  let dataSerializer: DataSerializer;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;
  let canvas: fabric.Canvas;
  let spyResults;
  let event: any;

  const points = [
    { x: 10, y: 10 },
    { x: 5, y: 10 },
    { x: 5, y: 20 },
  ];

  beforeEach(() => {
    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil);

    polygonTool = new PolygonTool(dataSerializer, utilities, workspaceUtil);

    addedPolygonOnCanvas = null;

    spyResults = {
      canvas: {
        getPointer: {
          x: 2,
          y: 3,
        },
      },
      PolarUtils: {
        isPolarActive: false,
        getPointerOrPolarCoords: { x: 10, y: 20 },
      },
      workspaceUtil: {
        getDetailScale: {},
      },
      DataSerializer: {
        saveObjects: { addedPolygonOnCanvas },
      },
    };

    event = { e: new MouseEvent('test') };

    FabricExtensionsPolyVertex.initialize();

    canvas = FabricCanvasMock.getCanvas();
    polygonTool.initialize(canvas);

    ActiveTool.setDefaultTool();
    ActiveMode.mode.name = MODES.select;
    ActiveMode.isPanning = false;
    ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.connectedPolygon;
    (canvas.getPointer as jasmine.Spy).and.callFake(() => spyResults.canvas.getPointer);

    CallbackInvoker.invoke = () => {};
    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeCancelRunCallback');

    spyOn(PolarUtils, 'isPolarActive').and.callFake(() => spyResults.PolarUtils.isPolarActive);
    spyOn(PolarUtils, 'getPointerOrPolarCoords').and.callFake(() => spyResults.PolarUtils.getPointerOrPolarCoords);

    spyOn(Calculate, 'getLineLength').and.returnValue(17.32);
    spyOn(Calculate, 'getLineCenterPoint').and.returnValue({ x: 20, y: 16 });
    spyOn(Calculate, 'setAndRenderPolygonPerimeter');
    spyOn(Calculate, 'setAndRenderPolygonArea');

    spyOn(ObjectFactory, 'buildPolygon').and.callFake((options, points) => {
      return Object.assign(
        {
          type: AnnotationsConstants.GROUP_TYPE.connectedPolygon,
          groupType: AnnotationsConstants.GROUP_TYPE.connectedPolygon,
          points: points,
          setCoords: jasmine.createSpy('obj.setCoords'),
        },
        options
      );
    });
    spyOn(ObjectFactory, 'buildLine').and.callThrough();
    spyOn(ObjectFactory, 'buildPolyVertex').and.callThrough();

    spyOn(ObjectUtils, 'generateGuid').and.returnValue('testGuid');

    spyOn(Utilities, 'resetActiveTool');
    spyOn(workspaceUtil, 'getDetailScale').and.returnValue({} as any);
  });

  describe('isActive', () => {
    it('should return true if active tool is connected polygon', () => {
      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.connectedPolygon;
      const result = polygonTool.isActive();
      expect(result).toBe(true);
    });
    it('should return true if active tool is area annotation', () => {
      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.areaAnnotation;
      const result = polygonTool.isActive();
      expect(result).toBe(true);
    });
    it('should return false if active tool is not connected polygon or area annotation', () => {
      ActiveTool.tool.name = 'not_' + AnnotationsConstants.GROUP_TYPE.areaAnnotation;
      const result = polygonTool.isActive();
      expect(result).toBe(false);
    });
  });

  describe('onKeyDown', () => {
    beforeEach(() => {
      spyOn(polygonTool, 'cancelRun');
      spyOn(polygonTool, 'endRun');
    });
    it('should cancel run if key is Escape', () => {
      polygonTool.onKeyDown({ which: Constants.KEY_CODES.Escape });
      expect(polygonTool.cancelRun).toHaveBeenCalledWith({ isExternal: false });
    });

    it('should end run if key is Enter', () => {
      polygonTool.onKeyDown({ which: Constants.KEY_CODES.Enter });
      expect(polygonTool.endRun).toHaveBeenCalledWith();
    });

    it('should do nothing for other keys', () => {
      polygonTool.onKeyDown({ which: 'unknown' });

      expect(polygonTool.endRun).not.toHaveBeenCalled();
      expect(polygonTool.cancelRun).not.toHaveBeenCalled();
    });
  });

  describe('endRun', () => {
    it('should do nothing if are not minimum 3 point and 2 lines', () => {
      polygonTool.onMouseUp(event);
      polygonTool.endRun();

      expect(ObjectFactory.buildPolygon).not.toHaveBeenCalled();
      expect(Utilities.resetActiveTool).not.toHaveBeenCalled();
    });

    it('should build connectedPolygon', () => {
      spyResults.canvas.getPointer = points[0];
      polygonTool.onMouseUp(event);

      spyResults.canvas.getPointer = points[1];
      polygonTool.onMouseUp(event);

      spyResults.canvas.getPointer = points[2];
      polygonTool.onMouseUp(event);

      const objectsToRemove = (canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);

      polygonTool.endRun();

      expect(utilities.setObjectSpecialStyle).toHaveBeenCalled();

      expect(ObjectFactory.buildPolygon).toHaveBeenCalledWith(
        {
          detailScaleMultiplier: undefined,
          groupId: 'testGuid',
          groupType: AnnotationsConstants.GROUP_TYPE.connectedPolygon,
          strokeDashArray: [0, 0],
          workspaceId: undefined,
        },
        points as [{ x: number; y: number }]
      );

      const polygon = (canvas.add as jasmine.Spy).calls.mostRecent().args[0];
      expect(polygon).toEqual(
        jasmine.objectContaining({
          type: AnnotationsConstants.GROUP_TYPE.connectedPolygon,
          groupType: AnnotationsConstants.GROUP_TYPE.connectedPolygon,
          points: points,

          detailScaleMultiplier: undefined,
          groupId: 'testGuid',
          strokeDashArray: [0, 0],
          workspaceId: undefined,
        })
      );

      expect(Calculate.setAndRenderPolygonPerimeter as jasmine.Spy).toHaveBeenCalled();
      expect(Calculate.setAndRenderPolygonArea as jasmine.Spy).toHaveBeenCalled();

      expect(canvas.remove).toHaveBeenCalledWith(...objectsToRemove);
      expect(Utilities.resetActiveTool).toHaveBeenCalled();
    });
  });

  describe('cancelRun', () => {
    it('should cancel run and remove pending objects', () => {
      spyResults.canvas.getPointer = points[0];
      polygonTool.onMouseUp(event);

      const vertex = (canvas.add as jasmine.Spy).calls.all()[0].args[0];
      const line = (canvas.add as jasmine.Spy).calls.all()[1].args[0];

      const result = polygonTool.cancelRun({ isExternal: true });

      const objectsToRemove = ((canvas.remove as jasmine.Spy).calls.all().map((x) => x.args) as any).flat();

      expect(objectsToRemove[0]).toEqual(vertex);
      expect(objectsToRemove[1]).toEqual(line);
      expect(objectsToRemove[2]).toEqual(ActiveCanvas.line1Text);

      expect(Utilities.resetActiveTool).toHaveBeenCalled();
      expect(canvas.requestRenderAll).toHaveBeenCalled();
      expect(ActiveRun.inProgress).toBeFalsy();
      expect(result).toEqual({
        isExternal: true,
        groupId: 'testGuid',
      });
    });
  });

  describe('onMouseUp', () => {
    it('should create the polyVertex and line controls', () => {
      spyResults.canvas.getPointer = points[0];
      polygonTool.onMouseUp(event);

      const vertex = (canvas.add as jasmine.Spy).calls.all()[0].args[0];
      const line = (canvas.add as jasmine.Spy).calls.all()[1].args[0];

      expect(vertex).not.toBeNull();
      expect(line).not.toBeNull();

      expect(vertex.type).toEqual('polyVertex');
      expect(line.type).toEqual('line');

      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledTimes(2);

      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(line);
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(vertex);
    });

    it('should create the polyVertex and line controls on polar mode', () => {
      spyResults.PolarUtils.isPolarActive = true;

      // draw the first point and line
      const firstPoint = { x: 12, y: 45 };
      spyResults.canvas.getPointer = firstPoint;
      polygonTool.onMouseUp(event);

      // move to new point and set polar point
      const polarPoint = { x: 112, y: 245 };
      const movedPoint = { x: 212, y: 345 };
      spyResults.PolarUtils.getPointerOrPolarCoords = polarPoint;
      spyResults.canvas.getPointer = movedPoint;

      polygonTool.onMouseMove(event);

      // fire mouseUp event in other point
      const mouseUpPoint = { x: 123, y: 456 };
      spyResults.canvas.getPointer = mouseUpPoint;
      polygonTool.onMouseUp(event);

      const addCanvasCallCount = (canvas.add as jasmine.Spy).calls.count();

      const latestVertex = (canvas.add as jasmine.Spy).calls.all()[addCanvasCallCount - 2].args[0];
      const latestLine = (canvas.add as jasmine.Spy).calls.all()[addCanvasCallCount - 1].args[0];

      expect(latestVertex).not.toBeNull();
      expect(latestLine).not.toBeNull();

      expect(latestVertex.type).toEqual('polyVertex');
      expect(latestLine.type).toEqual('line');

      expect(latestLine.x2).toEqual(polarPoint.x);
      expect(latestLine.y2).toEqual(polarPoint.y);

      expect(latestVertex.left).toEqual(polarPoint.x);
      expect(latestVertex.top).toEqual(polarPoint.y);
    });

    it('should build line without opacity override', () => {
      const firstPoint = points[0];
      spyResults.canvas.getPointer = firstPoint;
      polygonTool.onMouseUp(event);

      expect(ObjectFactory.buildLine).toHaveBeenCalled();
      const options = (ObjectFactory.buildLine as jasmine.Spy).calls.mostRecent().args[0];
      expect(options.opacity).not.toBeDefined();
    });

    it('should build polyVertex without opacity override', () => {
      const firstPoint = points[0];
      spyResults.canvas.getPointer = firstPoint;
      polygonTool.onMouseUp(event);

      expect(ObjectFactory.buildPolyVertex).toHaveBeenCalled();
      const options = (ObjectFactory.buildPolyVertex as jasmine.Spy).calls.mostRecent().args[0];
      expect(options.opacity).not.toBeDefined();
    });

    it('should do nothing when panMode is active', () => {
      ActiveMode.mode.name = MODES.pan;
      const pointer = { button: 2 };

      polygonTool.onMouseUp(event);
      const options = ObjectFactory.buildPolyVertex as jasmine.Spy;
      expect(options).not.toHaveBeenCalled();
    });
  });

  describe('onMouseMove', () => {
    it('should set coords x2, y2 for line', () => {
      const firstPoint = points[0];
      spyResults.canvas.getPointer = firstPoint;
      polygonTool.onMouseUp(event);

      const line = (canvas.add as jasmine.Spy).calls.all()[1].args[0];

      expect(line.x1).toBe(firstPoint.x);
      expect(line.x2).toBe(firstPoint.x);
      expect(line.y1).toBe(firstPoint.y);
      expect(line.y2).toBe(firstPoint.y);

      // move mouse to second point
      const secondPoint = points[1];
      spyResults.PolarUtils.getPointerOrPolarCoords = secondPoint;
      polygonTool.onMouseMove(event);

      expect(line.x2).toBe(secondPoint.x);
      expect(line.y2).toBe(secondPoint.y);

      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should set coords x2, y2 for line on polar mode', () => {
      spyResults.PolarUtils.isPolarActive = true;

      const firstPoint = points[0];
      spyResults.canvas.getPointer = firstPoint;
      polygonTool.onMouseUp(event);
      const line = (canvas.add as jasmine.Spy).calls.all()[1].args[0];

      expect(line.x1).toBe(firstPoint.x);
      expect(line.x2).toBe(firstPoint.x);
      expect(line.y1).toBe(firstPoint.y);
      expect(line.y2).toBe(firstPoint.y);

      // move mouse to second point
      const secondPoint = points[1];
      spyResults.PolarUtils.getPointerOrPolarCoords = secondPoint;
      polygonTool.onMouseMove(event);

      expect(line.x2).toBe(secondPoint.x);
      expect(line.y2).toBe(secondPoint.y);

      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });
  });
});
