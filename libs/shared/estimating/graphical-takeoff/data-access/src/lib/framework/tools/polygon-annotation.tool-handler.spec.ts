import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { CanvasTool, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import Constants from '../config/constants';
import Calculate from '../core/calculate';
import CallbackInvoker from '../core/callback-invoker';
import DataSerializer from '../core/data-serializer';
import { LocalizationUtilities } from '../core/localization-utilities';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import WorkspaceUtil from '../core/utilities.workspace';
import { FabricExtensionsPolyVertex } from '../extensions/fabric.extensions.poly-vertex';
import { PolygonAnnotationToolHandler } from './polygon-annotation.tool-handler';

describe('PolygonAnnotationToolHandler', () => {
  let tool: PolygonAnnotationToolHandler;
  let dataSerializer: DataSerializer;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;
  let canvas: fabric.Canvas;
  let spyResults;
  let event: any;
  let localizationUtilities: LocalizationUtilities;
  let calculate: Calculate;

  const points = [
    { x: 10, y: 10 },
    { x: 5, y: 10 },
    { x: 5, y: 20 },
  ];

  beforeEach(() => {
    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);
    (objectFactory.buildPolygon as jasmine.Spy).and.callFake((options, points) => ({
      type: AnnotationType.polygon,
      groupType: AnnotationGroupType.polygon,
      points: points,
      setCoords: jasmine.createSpy('obj.setCoords'),
      ...options,
    }));
    (objectFactory.buildLine as jasmine.Spy).and.callFake((options, points) => ({
      type: 'line',
      x1: points[0],
      y1: points[1],
      x2: points[2],
      y2: points[3],
      set: jasmine.createSpy('obj.set').and.callFake(function (prop) {
        Object.assign(this, prop);
        return this;
      }),
      setCoords: jasmine.createSpy('obj.setCoords'),
      ...options,
    }));
    (objectFactory.buildPolyVertex as jasmine.Spy).and.callFake((options, left, top, radius) => ({
      type: 'polyVertex',
      left: left,
      top: top,
      radius: radius,
      set: jasmine.createSpy('obj.set').and.callFake(function (prop) {
        Object.assign(this, prop);
        return this;
      }),
      setCoords: jasmine.createSpy('obj.setCoords'),
      ...options,
    }));

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: AnnotationGroupType.polygon } as CanvasTool);
      },
      get loadedDrawingScale() {
        return signal({
          scaleType: ScaleType.Imperial,
        } as Scale);
      },
      get loadedDrawingScaleMultiplier() {
        return signal(1);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    calculate = MockService(Calculate);
    spyOnAllFunctions(calculate);

    localizationUtilities = MockService(LocalizationUtilities);
    spyOnAllFunctions(localizationUtilities);

    workspaceUtil = MockService(WorkspaceUtil);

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
    };

    event = { e: new MouseEvent('test') };

    FabricExtensionsPolyVertex.initialize();

    canvas = FabricCanvasMock.getCanvas();

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: Calculate, useValue: calculate },
        { provide: DataSerializer, useValue: dataSerializer },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: LocalizationUtilities, useValue: localizationUtilities },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
      ],
    }).inject(PolygonAnnotationToolHandler);
    tool.initialize(canvas);

    ActiveMode.isPanning = false;
    (canvas.getPointer as jasmine.Spy).and.callFake(() => spyResults.canvas.getPointer);

    CallbackInvoker.invoke = () => {};
    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeCancelRunCallback');

    spyOn(PolarUtils, 'isPolarActive').and.callFake(() => spyResults.PolarUtils.isPolarActive);
    spyOn(PolarUtils, 'getPointerOrPolarCoords').and.callFake(() => spyResults.PolarUtils.getPointerOrPolarCoords);

    spyOn(Calculate, 'getLineLength').and.returnValue(17.32);
    spyOn(Calculate, 'getLineCenterPoint').and.returnValue({ x: 20, y: 16 });

    spyOn(ObjectUtils, 'generateGuid').and.returnValue('testGuid');

    spyOn(workspaceUtil, 'getDetailScale').and.returnValue({} as any);
  });

  describe('isActive', () => {
    it('should return true if active tool is connected polygon', () => {
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool', 'get').and.returnValue(
        signal({ name: AnnotationGroupType.polygon })
      );
      const result = tool.isActive();
      expect(result).toBe(true);
    });

    it('should return true if active tool is area annotation', () => {
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool', 'get').and.returnValue(
        signal({ name: AnnotationGroupType.areaTakeoff })
      );
      const result = tool.isActive();
      expect(result).toBe(true);
    });

    it('should return false if active tool is not connected polygon or area annotation', () => {
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool', 'get').and.returnValue(signal(undefined));
      const result = tool.isActive();
      expect(result).toBe(false);
    });
  });

  describe('onKeyDown', () => {
    beforeEach(() => {
      spyOn(tool, 'cancelRun');
      spyOn(tool, 'endRun');
    });
    it('should cancel run if key is Escape', () => {
      tool.onKeyDown({ which: Constants.KEY_CODES.Escape });
      expect(tool.cancelRun).toHaveBeenCalledWith({ isExternal: false });
    });

    it('should end run if key is Enter', () => {
      tool.onKeyDown({ which: Constants.KEY_CODES.Enter });
      expect(tool.endRun).toHaveBeenCalledWith();
    });

    it('should do nothing for other keys', () => {
      tool.onKeyDown({ which: 'unknown' });

      expect(tool.endRun).not.toHaveBeenCalled();
      expect(tool.cancelRun).not.toHaveBeenCalled();
    });
  });

  describe('endRun', () => {
    it('should do nothing if are not minimum 3 point and 2 lines', () => {
      tool.onMouseUp(event);
      tool.endRun();

      expect(objectFactory.buildPolygon).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.resetActiveTool).not.toHaveBeenCalled();
    });

    it('should build connectedPolygon', () => {
      spyResults.canvas.getPointer = points[0];
      tool.onMouseUp(event);

      spyResults.canvas.getPointer = points[1];
      tool.onMouseUp(event);

      spyResults.canvas.getPointer = points[2];
      tool.onMouseUp(event);

      const objectsToRemove = (canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);

      tool.endRun();

      expect(utilities.setObjectSpecialStyle).toHaveBeenCalled();

      expect(objectFactory.buildPolygon).toHaveBeenCalledWith(
        {
          detailScaleMultiplier: undefined,
          groupId: 'testGuid',
          groupType: AnnotationGroupType.polygon,
          strokeDashArray: [0, 0],
          workspaceId: undefined,
        },
        points as [{ x: number; y: number }]
      );

      const polygon = (canvas.add as jasmine.Spy).calls.mostRecent().args[0];
      expect(polygon).toEqual(
        jasmine.objectContaining({
          type: AnnotationType.polygon,
          groupType: AnnotationGroupType.polygon,
          points: points,

          detailScaleMultiplier: undefined,
          groupId: 'testGuid',
          strokeDashArray: [0, 0],
          workspaceId: undefined,
        })
      );

      expect(calculate.setAndRenderPolygonPerimeter as jasmine.Spy).toHaveBeenCalledWith(polygon, false);
      expect(calculate.setAndRenderPolygonArea as jasmine.Spy).toHaveBeenCalledWith(polygon, false);

      const saveObjectsArgs = (dataSerializer.saveObjects as jasmine.Spy).calls.mostRecent().args;

      const options = saveObjectsArgs[1];
      expect(options).toEqual({
        isNew: true,
        notify: false,
        runEnded: true,
        unCount: false,
      });

      expect(canvas.remove).toHaveBeenCalledWith(...objectsToRemove);
      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
    });
  });

  describe('cancelRun', () => {
    it('should cancel run and remove pending objects', () => {
      spyResults.canvas.getPointer = points[0];
      tool.onMouseUp(event);

      const vertex = (canvas.add as jasmine.Spy).calls.all()[0].args[0];
      const line = (canvas.add as jasmine.Spy).calls.all()[1].args[0];

      const result = tool.cancelRun({ isExternal: true });

      const objectsToRemove = ((canvas.remove as jasmine.Spy).calls.all().map((x) => x.args) as any).flat();

      expect(objectsToRemove[0]).toEqual(vertex);
      expect(objectsToRemove[1]).toEqual(line);
      expect(objectsToRemove[2]).toEqual(ActiveCanvas.line1Text);

      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
      expect(canvas.requestRenderAll).toHaveBeenCalled();
      expect(result).toEqual({
        isExternal: true,
        groupId: 'testGuid',
      });
    });
  });

  describe('onMouseUp', () => {
    it('should create the polyVertex and line controls', () => {
      spyResults.canvas.getPointer = points[0];
      tool.onMouseUp(event);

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
      tool.onMouseUp(event);

      // move to new point and set polar point
      const polarPoint = { x: 112, y: 245 };
      const movedPoint = { x: 212, y: 345 };
      spyResults.PolarUtils.getPointerOrPolarCoords = polarPoint;
      spyResults.canvas.getPointer = movedPoint;
      (localizationUtilities.localizeNumber as jasmine.Spy).and.returnValue('224.10ft');

      tool.onMouseMove(event);

      // fire mouseUp event in other point
      const mouseUpPoint = { x: 123, y: 456 };
      spyResults.canvas.getPointer = mouseUpPoint;
      tool.onMouseUp(event);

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
      tool.onMouseUp(event);

      expect(objectFactory.buildLine).toHaveBeenCalled();
      const options = (objectFactory.buildLine as jasmine.Spy).calls.mostRecent().args[0];
      expect(options.opacity).not.toBeDefined();
    });

    it('should build polyVertex without opacity override', () => {
      const firstPoint = points[0];
      spyResults.canvas.getPointer = firstPoint;
      tool.onMouseUp(event);

      expect(objectFactory.buildPolyVertex).toHaveBeenCalled();
      const options = (objectFactory.buildPolyVertex as jasmine.Spy).calls.mostRecent().args[0];
      expect(options.opacity).not.toBeDefined();
    });
  });

  describe('onMouseMove', () => {
    it('should set coords x2, y2 for line', () => {
      const firstPoint = points[0];
      spyResults.canvas.getPointer = firstPoint;
      tool.onMouseUp(event);

      const line = (canvas.add as jasmine.Spy).calls.all()[1].args[0];

      expect(line.x1).toBe(firstPoint.x);
      expect(line.x2).toBe(firstPoint.x);
      expect(line.y1).toBe(firstPoint.y);
      expect(line.y2).toBe(firstPoint.y);

      (localizationUtilities.localizeNumber as jasmine.Spy).and.returnValue('123.56ft');
      // move mouse to second point
      const secondPoint = points[1];
      spyResults.PolarUtils.getPointerOrPolarCoords = secondPoint;
      tool.onMouseMove(event);

      expect(line.x2).toBe(secondPoint.x);
      expect(line.y2).toBe(secondPoint.y);

      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should set coords x2, y2 for line on polar mode', () => {
      spyResults.PolarUtils.isPolarActive = true;

      const firstPoint = points[0];
      spyResults.canvas.getPointer = firstPoint;
      tool.onMouseUp(event);
      const line = (canvas.add as jasmine.Spy).calls.all()[1].args[0];

      expect(line.x1).toBe(firstPoint.x);
      expect(line.x2).toBe(firstPoint.x);
      expect(line.y1).toBe(firstPoint.y);
      expect(line.y2).toBe(firstPoint.y);
      (localizationUtilities.localizeNumber as jasmine.Spy).and.returnValue('543.78ft');

      // move mouse to second point
      const secondPoint = points[1];
      spyResults.PolarUtils.getPointerOrPolarCoords = secondPoint;
      tool.onMouseMove(event);

      expect(line.x2).toBe(secondPoint.x);
      expect(line.y2).toBe(secondPoint.y);

      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });
  });
});
