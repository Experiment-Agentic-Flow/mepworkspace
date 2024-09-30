import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import Constants from '../config/constants';
import Calculate from '../core/calculate';
import CallbackInvoker from '../core/callback-invoker';
import { LocalizationUtilities } from '../core/localization-utilities';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import WorkspaceUtil from '../core/utilities.workspace';
import { FabricExtensionsPolyVertex } from '../extensions/fabric.extensions.poly-vertex';
import { PolygonWorkspaceAnnotationToolHandler } from './polygon-workspace-annotation.tool';

describe('PolygonWorkspaceAnnotationToolHandler', () => {
  let tool: PolygonWorkspaceAnnotationToolHandler;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;
  let spyResults: any;
  let event: any;
  let localizationUtilities: LocalizationUtilities;

  let points: { x: number; y: number }[];

  beforeEach(() => {
    points = [
      { x: 10, y: 10 },
      { x: 5, y: 10 },
      { x: 5, y: 20 },
    ];

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);
    (objectFactory.buildPolygonWorkspace as jasmine.Spy).and.callFake((options, points) => ({
      type: AnnotationType.polygonWorkspace,
      groupType: AnnotationGroupType.polygonWorkspace,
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
      get loadedDrawingScale() {
        return signal({
          screenUoM: { abbreviation: 'ft' },
          scaleType: ScaleType.NoScale,
          drawingUoM: { abbreviation: 'ft' },
          drawingLength: 1,
        } as Scale);
      },
      get loadedDrawingScaleMultiplier() {
        return signal(1);
      },
    });

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    localizationUtilities = MockService(LocalizationUtilities);
    spyOnAllFunctions(localizationUtilities);
    (localizationUtilities.localizeNumber as jasmine.Spy).and.callFake((x) => `${x}ft`);

    workspaceUtil = MockService(WorkspaceUtil);

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: LocalizationUtilities, useValue: localizationUtilities },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
      ],
    }).inject(PolygonWorkspaceAnnotationToolHandler);
    const proto = Object.getPrototypeOf(tool);
    spyOn(proto, 'endWorkspaceRun');

    spyResults = {
      ActiveCanvas: {
        canvas: {
          getPointer: {
            x: 2,
            y: 3,
          },
        },
      },
      PolarUtils: {
        isPolarActive: false,
        getPointerOrPolarCoords: { x: 10, y: 20 },
      },
      workspaceUtil: {
        getDetailScale: {},
      },
    };

    event = { e: new MouseEvent('test') };

    FabricExtensionsPolyVertex.initialize();

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    tool.initialize(ActiveCanvas.canvas);

    ActiveTool.setDefaultTool();
    ActiveTool.tool.name = AnnotationGroupType.polygonWorkspace;
    ActiveMode.isPanning = false;

    (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.callFake(() => spyResults.ActiveCanvas.canvas.getPointer);

    CallbackInvoker.invoke = () => {};
    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeCancelRunCallback');

    spyOn(Calculate, 'getLineLength').and.returnValue(17.32);
    spyOn(Calculate, 'getLineCenterPoint').and.returnValue({ x: 20, y: 16 });

    spyOn(ObjectUtils, 'generateGuid').and.returnValue('newTestGuid');
    spyOn(ObjectUtils, 'destroy');

    spyOn(PolarUtils, 'getPointerOrPolarCoords').and.callFake(() => spyResults.PolarUtils.getPointerOrPolarCoords);
    spyOn(PolarUtils, 'isPolarActive').and.callFake(() => spyResults.PolarUtils.isPolarActive);

    spyOn(workspaceUtil, 'getDetailScale').and.callFake(() => spyResults.workspaceUtil.getDetailScale);
  });

  describe('isActive', () => {
    it('should return true if active tool is polygonWorkspace', () => {
      ActiveTool.tool.name = AnnotationGroupType.polygonWorkspace;
      const result = tool.isActive();
      expect(result).toBe(true);
    });

    it('should return false if active tool is NOT polygonWorkspace', () => {
      ActiveTool.tool.name = 'not_' + AnnotationGroupType.polygonWorkspace;
      const result = tool.isActive();
      expect(result).toBe(false);
    });
  });

  describe('onMouseUp()', () => {
    it('should create the polyVertex and line controls', () => {
      spyResults.ActiveCanvas.canvas.getPointer = points[0];

      tool.onMouseUp(event);

      const vertex = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[0].args[0];
      const line = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[1].args[0];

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
      spyResults.ActiveCanvas.canvas.getPointer = firstPoint;
      tool.onMouseUp(event);

      // move to new point and set polar point
      const polarPoint = { x: 112, y: 245 };
      const movedPoint = { x: 212, y: 345 };
      spyResults.PolarUtils.getPointerOrPolarCoords = polarPoint;
      spyResults.ActiveCanvas.canvas.getPointer = movedPoint;

      tool.onMouseMove(event);

      // fire mouseUp event in other point
      const mouseUpPoint = { x: 123, y: 456 };
      spyResults.ActiveCanvas.canvas.getPointer = mouseUpPoint;
      tool.onMouseUp(event);

      const addCanvasCallCount = (ActiveCanvas.canvas.add as jasmine.Spy).calls.count();

      const latestVertex = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[addCanvasCallCount - 2].args[0];
      const latestLine = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[addCanvasCallCount - 1].args[0];

      expect(latestVertex).not.toBeNull();
      expect(latestLine).not.toBeNull();

      expect(latestVertex.type).toEqual('polyVertex');
      expect(latestLine.type).toEqual('line');

      expect(latestLine.x2).toEqual(polarPoint.x);
      expect(latestLine.y2).toEqual(polarPoint.y);

      expect(latestVertex.left).toEqual(polarPoint.x);
      expect(latestVertex.top).toEqual(polarPoint.y);
    });

    it('should do nothing when panMode is active', () => {
      event = new MouseEvent('test', { button: 2 });
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasMode', 'get').and.returnValue(signal<MODES>(MODES.pan));
      tool.onMouseUp({ e: event });

      expect(ObjectUtils.generateGuid).not.toHaveBeenCalled();
    });
  });

  describe('onMouseMove()', () => {
    it('if mouse down was not handled before, it should do nothing', () => {
      tool.onMouseMove(event);

      expect(ActiveCanvas.canvas.remove).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
      expect(PolarUtils.getPointerOrPolarCoords).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    it('should set the x2, y2 coords for line on polar mode or not', () => {
      const firstPoint = points[0];
      spyResults.ActiveCanvas.canvas.getPointer = firstPoint;

      tool.onMouseUp(event);

      const line = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[1].args[0];

      expect(line.x1).toBe(firstPoint.x);
      expect(line.x2).toBe(firstPoint.x);
      expect(line.y1).toBe(firstPoint.y);
      expect(line.y2).toBe(firstPoint.y);

      // move mouse to second point
      const secondPoint = points[1];
      spyResults.PolarUtils.getPointerOrPolarCoords = secondPoint;
      tool.onMouseMove(event);

      expect(line.x2).toBe(secondPoint.x);
      expect(line.y2).toBe(secondPoint.y);

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it(`should display length decoration without detailScaleMultiplier when drawing scale is not ${ScaleType.NoScale}`, () => {
      spyOnProperty(sharedGraphicalTakeoffFacade, 'loadedDrawingScale', 'get').and.returnValue(
        signal({
          scaleType: ScaleType.Metric,
          drawingUoM: { abbreviation: 'm' },
        } as Scale)
      );
      (localizationUtilities.localizeNumber as jasmine.Spy).and.returnValue('17.32m');

      tool.onMouseUp(event);
      tool.onMouseMove(event);

      expect(ActiveCanvas.line1Text).toEqual(
        jasmine.objectContaining({
          left: 20,
          top: 16,
          text: 17.32 + sharedGraphicalTakeoffFacade.loadedDrawingScale().drawingUoM.abbreviation,
        })
      );
      expect(ActiveCanvas.canvas.remove).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.add).toHaveBeenCalled();
    });

    it(`should display length decoration with detailScaleMultiplier when drawing scale is not ${ScaleType.NoScale}`, () => {
      spyOnProperty(sharedGraphicalTakeoffFacade, 'loadedDrawingScale', 'get').and.returnValue(
        signal({
          scaleType: ScaleType.Metric,
          drawingUoM: { abbreviation: 'm' },
        } as Scale)
      );

      const mockDetailScale = {
        workspaceId: 'workspaceId',
        detailScaleMultiplier: 5.7,
      };
      spyResults.workspaceUtil.getDetailScale = mockDetailScale;
      (localizationUtilities.localizeNumber as jasmine.Spy).and.returnValue('98.72m');

      tool.onMouseUp(event);
      tool.onMouseMove(event);

      expect(ActiveCanvas.line1Text).toEqual(
        jasmine.objectContaining({
          left: 20,
          top: 16,
          text:
            (17.32 * mockDetailScale.detailScaleMultiplier).toFixed(2) +
            sharedGraphicalTakeoffFacade.loadedDrawingScale().drawingUoM.abbreviation,
        })
      );
      expect(ActiveCanvas.canvas.remove).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.add).toHaveBeenCalled();
    });
  });

  describe('onKeyDown()', () => {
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

  describe('endRun()', () => {
    it('should do nothing if are not minimum 3 point and 2 lines', () => {
      tool.onMouseUp(event);

      tool.endRun();

      expect(objectFactory.buildPolygonWorkspace).not.toHaveBeenCalled();
    });

    it('should build polygon workspace', () => {
      spyResults.ActiveCanvas.canvas.getPointer = points[0];
      tool.onMouseUp(event);

      spyResults.ActiveCanvas.canvas.getPointer = points[1];
      tool.onMouseUp(event);

      spyResults.ActiveCanvas.canvas.getPointer = points[2];
      tool.onMouseUp(event);

      const objectsToRemove = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);

      tool.endRun();

      expect(utilities.setObjectSpecialStyle).toHaveBeenCalled();

      expect(objectFactory.buildPolygonWorkspace).toHaveBeenCalledWith(
        {
          detailScaleMultiplier: undefined,
          fontFamily: 'Helvetica',
          fontSize: 20,
          fontWeight: 'normal',
          groupId: 'newTestGuid',
          groupType: AnnotationGroupType.polygonWorkspace,
          label: 'Polygon Workspace',
          strokeDashArray: [0, 0],
          workspaceId: undefined,
        },
        points as [{ x: number; y: number }]
      );

      const polygonWorkspace = (ActiveCanvas.canvas.add as jasmine.Spy).calls.mostRecent().args[0];
      expect(polygonWorkspace).toEqual(
        jasmine.objectContaining({
          type: AnnotationType.polygonWorkspace,
          groupType: AnnotationGroupType.polygonWorkspace,
          points: points,

          detailScaleMultiplier: undefined,
          fontFamily: 'Helvetica',
          fontSize: 20,
          fontWeight: 'normal',
          groupId: 'newTestGuid',
          label: 'Polygon Workspace',
          strokeDashArray: [0, 0],
          workspaceId: undefined,
        })
      );

      expect(Object.getPrototypeOf(tool).endWorkspaceRun).toHaveBeenCalledWith(polygonWorkspace);
      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(...objectsToRemove);
    });
  });

  describe('cancelRun()', () => {
    it('should remove pending objects', () => {
      tool.onMouseUp(event);
      tool.onMouseUp(event);

      const objectsToRemove = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);

      const result = tool.cancelRun({ isExternal: true });

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(...objectsToRemove);
      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(ActiveCanvas.line1Text);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();

      expect(ActiveRun.inProgress).toBeFalsy();

      expect(result).toEqual({
        isExternal: true,
        groupId: 'newTestGuid',
      });
    });
  });
});
