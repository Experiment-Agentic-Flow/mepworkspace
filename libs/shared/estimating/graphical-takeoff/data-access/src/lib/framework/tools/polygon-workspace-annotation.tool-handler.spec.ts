import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { CanvasTool, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import Constants from '../config/constants';
import { AnnotationSaveProcessor } from '../core/annotation-save-processor';
import Calculate from '../core/calculate';
import { LocalizationUtilities } from '../core/localization-utilities';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import WorkspaceUtil from '../core/utilities.workspace';
import { CursorEventsProcessor } from '../events/cursor-events.processor';
import { FabricExtensionsPolyVertex } from '../extensions/fabric.extensions.poly-vertex';
import { FabricAnnotationUtils } from '../utils/fabric-annotation-utils';
import { PolygonWorkspaceAnnotationToolHandler } from './polygon-workspace-annotation.tool-handler';

describe('PolygonWorkspaceAnnotationToolHandler', () => {
  let tool: PolygonWorkspaceAnnotationToolHandler;

  let annotationSaveProcessor: AnnotationSaveProcessor;
  let cursorEventsProcessor: CursorEventsProcessor;
  let event: any;
  let fabricAnnotationUtils: FabricAnnotationUtils;
  let localizationUtilities: LocalizationUtilities;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let spyResults: any;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;

  let points: { x: number; y: number }[];

  beforeEach(() => {
    points = [
      { x: 10, y: 10 },
      { x: 5, y: 10 },
      { x: 5, y: 20 },
      { x: 15, y: 20 },
    ];

    annotationSaveProcessor = MockService(AnnotationSaveProcessor, {
      saveAnnotationObjects: jest
        .fn()
        .mockName('saveObjects')
        .mockImplementation((objects) => objects),
    });

    fabricAnnotationUtils = MockService(FabricAnnotationUtils, {
      setCurrentAnnotationGroup: jest.fn(),
    });

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);
    (objectFactory.buildPolygonWorkspace as jest.Mock).mockImplementation((options, points) => ({
      type: AnnotationType.polygonWorkspace,
      groupType: AnnotationGroupType.polygonWorkspace,
      points: points,
      setCoords: jest.fn().mockName('obj.setCoords'),
      ...options,
    }));
    (objectFactory.buildLine as jest.Mock).mockImplementation((options, points) => ({
      type: 'line',
      x1: points[0],
      y1: points[1],
      x2: points[2],
      y2: points[3],
      set: jest
        .fn()
        .mockName('obj.set')
        .mockImplementation(function (prop) {
          Object.assign(this, prop);
          return this;
        }),
      setCoords: jest.fn().mockName('obj.setCoords'),
      ...options,
    }));
    (objectFactory.buildPolyVertex as jest.Mock).mockImplementation((options, left, top, radius) => ({
      type: 'polyVertex',
      left: left,
      top: top,
      radius: radius,
      set: jest
        .fn()
        .mockName('obj.set')
        .mockImplementation(function (prop) {
          Object.assign(this, prop);
          return this;
        }),
      setCoords: jest.fn().mockName('obj.setCoords'),
      ...options,
    }));

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: AnnotationGroupType.polygonWorkspace } as CanvasTool);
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
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    cursorEventsProcessor = MockService(CursorEventsProcessor);
    spyOnAllFunctions(cursorEventsProcessor);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    localizationUtilities = MockService(LocalizationUtilities);
    spyOnAllFunctions(localizationUtilities);
    localizationUtilities.localizeNumber = jest.fn().mockImplementation((x) => `${x}ft`);

    workspaceUtil = MockService(WorkspaceUtil);

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: CursorEventsProcessor, useValue: cursorEventsProcessor },
        { provide: FabricAnnotationUtils, useValue: fabricAnnotationUtils },
        { provide: LocalizationUtilities, useValue: localizationUtilities },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
      ],
    }).inject(PolygonWorkspaceAnnotationToolHandler);
    const proto = Object.getPrototypeOf(tool);
    jest.spyOn(proto, 'endWorkspaceRun');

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
        getPolarCoords: { x: 10, y: 20 },
      },
      workspaceUtil: {
        getDetailScale: {},
      },
    };

    event = { e: new MouseEvent('test') };

    FabricExtensionsPolyVertex.initialize();

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    tool.initialize(ActiveCanvas.canvas);

    jest.spyOn(ActiveCanvas.line1Text, 'set');

    jest.spyOn(ObjectUtils, 'destroy').mockImplementation();

    ActiveMode.isPanning = false;

    ActiveCanvas.canvas.getPointer = jest.fn().mockImplementation(() => spyResults.ActiveCanvas.canvas.getPointer);

    jest.spyOn(Calculate, 'getLineLength').mockReturnValue(17.32);
    jest.spyOn(Calculate, 'getLineCenterPoint').mockReturnValue({ x: 20, y: 16 });

    jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValue('newTestGuid');
    jest.spyOn(ObjectUtils, 'destroy');

    jest.spyOn(PolarUtils, 'getPolarCoords').mockImplementation(() => spyResults.PolarUtils.getPolarCoords);
    jest.spyOn(PolarUtils, 'isPolarActive').mockImplementation(() => spyResults.PolarUtils.isPolarActive);

    jest.spyOn(workspaceUtil, 'getDetailScale').mockImplementation(() => spyResults.workspaceUtil.getDetailScale);

    jest.spyOn(cursorEventsProcessor, 'getMostRecentPointer').mockReturnValue({ x: 100, y: 100 });
  });

  describe('isActive', () => {
    it('should return true if active tool is polygonWorkspace', () => {
      const result = tool.isActive();
      expect(result).toBe(true);
    });

    it('should return false if active tool is NOT polygonWorkspace', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));
      const result = tool.isActive();
      expect(result).toBe(false);
    });
  });

  describe('onMouseUp()', () => {
    it('should create the polyVertex and line controls', () => {
      spyResults.ActiveCanvas.canvas.getPointer = points[0];

      tool.onMouseUp(event);

      const vertex = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls[0][0];
      const line = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls[1][0];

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
      spyResults.PolarUtils.getPolarCoords = polarPoint;
      spyResults.ActiveCanvas.canvas.getPointer = movedPoint;

      tool.onMouseMove(event);

      // fire mouseUp event in other point
      const mouseUpPoint = { x: 123, y: 456 };
      spyResults.ActiveCanvas.canvas.getPointer = mouseUpPoint;
      tool.onMouseUp(event);

      const addCanvasCallCount = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls.length;

      const latestVertex = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls[addCanvasCallCount - 2][0];
      const latestLine = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls[addCanvasCallCount - 1][0] as any;

      expect(latestVertex).not.toBeNull();
      expect(latestLine).not.toBeNull();

      expect(latestVertex.type).toEqual('polyVertex');
      expect(latestLine.type).toEqual('line');

      expect(latestLine.x1).toEqual(polarPoint.x);
      expect(latestLine.y1).toEqual(polarPoint.y);
      expect(latestLine.x2).toEqual(mouseUpPoint.x);
      expect(latestLine.y2).toEqual(mouseUpPoint.y);

      expect(latestVertex.left).toEqual(polarPoint.x);
      expect(latestVertex.top).toEqual(polarPoint.y);
    });

    it('should do nothing when panMode is active', () => {
      event = new MouseEvent('test', { button: 2 });
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);
      jest.spyOn(ObjectUtils, 'generateGuid').mockClear();
      tool.onMouseUp({ e: event });

      expect(ObjectUtils.generateGuid).not.toHaveBeenCalled();
    });
  });

  describe('onMouseMove()', () => {
    it('if mouse down was not handled before, it should do nothing', () => {
      jest.clearAllMocks();
      tool.onMouseMove(event);

      expect(ActiveCanvas.canvas.remove).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
      expect(PolarUtils.getPolarCoords).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    it('should set the x2, y2 coords for line on polar mode or not', () => {
      const firstPoint = points[0];
      spyResults.ActiveCanvas.canvas.getPointer = firstPoint;

      tool.onMouseUp(event);

      const line = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls[1][0] as any;

      expect(line.x1).toBe(firstPoint.x);
      expect(line.x2).toBe(firstPoint.x);
      expect(line.y1).toBe(firstPoint.y);
      expect(line.y2).toBe(firstPoint.y);

      // move mouse to second point
      const secondPoint = points[1];
      spyResults.PolarUtils.getPolarCoords = secondPoint;
      tool.onMouseMove(event);

      expect(line.x2).toBe(secondPoint.x);
      expect(line.y2).toBe(secondPoint.y);

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it(`should display length decoration without detailScaleMultiplier when drawing scale is not ${ScaleType.NoScale}`, () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingScale').mockReturnValue({
        scaleType: ScaleType.Metric,
        drawingUoM: { abbreviation: 'm' },
      } as Scale);
      (localizationUtilities.localizeNumber as jest.Mock).mockReturnValue('17.32m');

      tool.onMouseUp(event);
      tool.onMouseMove(event);

      expect(ActiveCanvas.line1Text).toEqual(
        expect.objectContaining({
          left: 20,
          top: 16,
          text: 17.32 + sharedGraphicalTakeoffFacade.loadedDrawingScale().drawingUoM.abbreviation,
        })
      );
      expect(ActiveCanvas.canvas.remove).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.add).toHaveBeenCalled();
    });

    it(`should display length decoration with detailScaleMultiplier when drawing scale is not ${ScaleType.NoScale}`, () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingScale').mockReturnValue({
        scaleType: ScaleType.Metric,
        drawingUoM: { abbreviation: 'm' },
      } as Scale);

      const mockDetailScale = {
        workspaceId: 'workspaceId',
        detailScaleMultiplier: 5.7,
      };
      spyResults.workspaceUtil.getDetailScale = mockDetailScale;
      localizationUtilities.localizeNumber = jest.fn().mockReturnValue('98.72m');

      tool.onMouseUp(event);
      tool.onMouseMove(event);

      expect(ActiveCanvas.line1Text).toEqual(
        expect.objectContaining({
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
      jest.spyOn(tool, 'cancelRun');
      jest.spyOn(tool, 'endRun');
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

      spyResults.ActiveCanvas.canvas.getPointer = points[3];
      tool.onMouseUp(event);

      const objectsToRemove = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls.map((call) => call[0]);

      tool.endRun();

      expect(utilities.setObjectSpecialStyle).toHaveBeenCalled();

      expect(objectFactory.buildPolygonWorkspace).toHaveBeenCalledWith(
        {
          detailScaleMultiplier: undefined,
          fontFamily: 'Helvetica',
          fontSize: '20',
          fontWeight: 'normal',
          groupId: 'newTestGuid',
          groupType: AnnotationGroupType.polygonWorkspace,
          strokeDashArray: [0, 0],
          workspaceId: undefined,
        },
        points as [{ x: number; y: number }]
      );

      const polygonWorkspace = jest.spyOn(ActiveCanvas.canvas, 'add').mock.lastCall[0] as any;
      expect(polygonWorkspace).toEqual(
        expect.objectContaining({
          type: AnnotationType.polygonWorkspace,
          groupType: AnnotationGroupType.polygonWorkspace,
          points: points,
          detailScaleMultiplier: undefined,
          fontFamily: 'Helvetica',
          fontSize: '20', // actual default option is a string
          fontWeight: 'normal',
          groupId: 'newTestGuid',
          strokeDashArray: [0, 0],
          workspaceId: undefined,
        })
      );
      expect(polygonWorkspace.detailScale).toEqual(
        expect.objectContaining({
          drawingLength: 1,
          screenUoM: expect.objectContaining({ abbreviation: 'ft' }),
          drawingUoM: expect.objectContaining({ abbreviation: 'ft' }),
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

      const objectsToRemove = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls.map((call) => call[0]);

      const result = tool.cancelRun({ isExternal: true });

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(...objectsToRemove);
      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(ActiveCanvas.line1Text);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();

      expect(result).toEqual({
        isExternal: true,
        groupId: 'newTestGuid',
      });
    });
  });

  describe('undoInRun', () => {
    const event = { e: new MouseEvent('test', { button: 0 }) };

    beforeEach(() => {
      jest.spyOn(ObjectUtils, 'destroy').mockClear();
    });

    it('should remove the last line and vertex and update current run annotation group', () => {
      spyResults.ActiveCanvas.canvas.getPointer = points[0];
      tool.onMouseUp(event);
      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledExactlyOnceWith([]);

      jest.spyOn(fabricAnnotationUtils, 'setCurrentAnnotationGroup').mockClear();
      tool.onMouseUp(event);
      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledExactlyOnceWith([]);

      spyResults.ActiveCanvas.canvas.getPointer = points[1];
      jest.spyOn(fabricAnnotationUtils, 'setCurrentAnnotationGroup').mockClear();
      tool.onMouseUp(event);
      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledExactlyOnceWith([
        expect.objectContaining({ type: AnnotationType.polygonWorkspace }),
      ]);

      const addedCalls = (ActiveCanvas.canvas.add as jest.Mock).mock.calls;
      const lastVertexBeforeUndo = addedCalls[addedCalls.length - 2][0];
      const lastLineBeforeUndo = addedCalls[addedCalls.length - 1][0];

      jest.spyOn(fabricAnnotationUtils, 'setCurrentAnnotationGroup').mockClear();
      tool.undoInRun();
      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledExactlyOnceWith([]);

      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(2);
      expect(ObjectUtils.destroy).toHaveBeenCalledWith(lastLineBeforeUndo);
      expect(ObjectUtils.destroy).toHaveBeenCalledWith(lastVertexBeforeUndo);

      expect(cursorEventsProcessor.getMostRecentPointer).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should reset the run if only one point and line remain after undo', () => {
      (ActiveCanvas.canvas.getPointer as jest.Mock).mockReturnValueOnce(points[0]);
      tool.onMouseUp(event);

      const addedCalls = (ActiveCanvas.canvas.add as jest.Mock).mock.calls;
      const vertexToRemove = addedCalls[0][0];
      const lineToRemove = addedCalls[1][0];

      tool.undoInRun();

      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(2);
      expect(ObjectUtils.destroy).toHaveBeenCalledWith(lineToRemove);
      expect(ObjectUtils.destroy).toHaveBeenCalledWith(vertexToRemove);

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(...[]);
      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(ActiveCanvas.line1Text);
      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledTimes(2);

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);

      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledWith([]);
    });

    it('should cancel the run if undo is performed when no objects have been added', () => {
      const cancelRunSpy = jest.spyOn(tool, 'cancelRun');
      tool.undoInRun();

      expect(cancelRunSpy).toHaveBeenCalledWith({ isExternal: false });
      expect(ObjectUtils.destroy).not.toHaveBeenCalled();
    });
  });
});
