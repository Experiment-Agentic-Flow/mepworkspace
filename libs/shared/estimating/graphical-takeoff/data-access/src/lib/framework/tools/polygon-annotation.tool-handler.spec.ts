import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActionType, AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { CanvasTool, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { fabric } from 'fabric';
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
import { PolygonAnnotationToolHandler } from './polygon-annotation.tool-handler';
import { PolygonUtils } from '../utils/polygon-utils';

describe('PolygonAnnotationToolHandler', () => {
  let annotationSaveProcessor: AnnotationSaveProcessor;
  let calculate: Calculate;
  let canvas: fabric.Canvas;
  let cursorEventsProcessor: CursorEventsProcessor;
  let event: any;
  let fabricAnnotationUtils: FabricAnnotationUtils;
  let localizationUtilities: LocalizationUtilities;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let spyResults;
  let tool: PolygonAnnotationToolHandler;
  let polygonUtils: PolygonUtils;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;

  const points = [
    { x: 10, y: 10 },
    { x: 5, y: 10 },
    { x: 5, y: 20 },
    { x: 15, y: 20 },
  ];

  beforeEach(() => {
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
    (objectFactory.buildPolygon as jest.Mock).mockImplementation((options, points) => ({
      type: AnnotationType.polygon,
      groupType: AnnotationGroupType.polygon,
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
    (objectFactory.buildPolyVertex as jest.Mock).mockImplementation((left, top) => ({
      type: 'polyVertex',
      left: left,
      top: top,
      set: jest
        .fn()
        .mockName('obj.set')
        .mockImplementation(function (prop) {
          Object.assign(this, prop);
          return this;
        }),
      setCoords: jest.fn().mockName('obj.setCoords'),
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

    cursorEventsProcessor = MockService(CursorEventsProcessor);
    spyOnAllFunctions(cursorEventsProcessor);

    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    polygonUtils = MockService(PolygonUtils, {
      setPolygonPositionBasedOnPoints: jest.fn(),
    });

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
        getPolarCoords: { x: 10, y: 20 },
      },
    };

    event = { e: new MouseEvent('test') };

    FabricExtensionsPolyVertex.initialize();

    canvas = FabricCanvasMock.getCanvas();

    jest.spyOn(ActiveCanvas.line1Text, 'set').mockImplementation();

    jest.spyOn(ObjectUtils, 'destroy').mockImplementation();

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: Calculate, useValue: calculate },
        { provide: CursorEventsProcessor, useValue: cursorEventsProcessor },
        { provide: FabricAnnotationUtils, useValue: fabricAnnotationUtils },
        { provide: LocalizationUtilities, useValue: localizationUtilities },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: PolygonUtils, useValue: polygonUtils },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
      ],
    }).inject(PolygonAnnotationToolHandler);
    tool.initialize(canvas);

    ActiveMode.isPanning = false;
    canvas.getPointer = jest.fn().mockImplementation(() => spyResults.canvas.getPointer);

    jest.spyOn(PolarUtils, 'isPolarActive').mockImplementation(() => spyResults.PolarUtils.isPolarActive);
    jest.spyOn(PolarUtils, 'getPolarCoords').mockImplementation(() => spyResults.PolarUtils.getPolarCoords);

    jest.spyOn(Calculate, 'getLineLength').mockReturnValue(17.32);
    jest.spyOn(Calculate, 'getLineCenterPoint').mockReturnValue({ x: 20, y: 16 });

    jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValue('testGuid');

    jest.spyOn(workspaceUtil, 'getDetailScale').mockReturnValue({} as any);

    jest.spyOn(cursorEventsProcessor, 'getMostRecentPointer').mockReturnValue({ x: 100, y: 100 });
  });

  describe('isActive', () => {
    it('should return true if active tool is connected polygon', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.polygon }));
      const result = tool.isActive();
      expect(result).toBe(true);
    });

    it('should return true if active tool is area annotation', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.areaTakeoff }));
      const result = tool.isActive();
      expect(result).toBe(true);
    });

    it('should return false if active tool is not connected polygon or area annotation', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));
      const result = tool.isActive();
      expect(result).toBe(false);
    });
  });

  describe('onKeyDown', () => {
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

  describe('endRun', () => {
    it('should do nothing if are not minimum 3 point and 2 lines', () => {
      tool.onMouseUp(event);
      tool.endRun();

      expect(objectFactory.buildPolygon).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.resetActiveTool).not.toHaveBeenCalled();
    });

    it('should remove the additional cursor point and set polygon position', () => {
      // click 3 points with mouse moves in between
      spyResults.canvas.getPointer = points[0];
      tool.onMouseUp(event);

      spyResults.canvas.getPointer = points[1];
      tool.onMouseMove(event);
      tool.onMouseUp(event);

      spyResults.canvas.getPointer = points[2];
      tool.onMouseMove(event);
      tool.onMouseUp(event);

      // move the mouse without clicking
      spyResults.canvas.getPointer = points[3];
      spyResults.PolarUtils.getPolarCoords = points[3];
      tool.onMouseMove(event);

      tool.endRun();

      expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledWith(
        [
          expect.objectContaining({
            points: [points[0], points[1], points[2]],
          }),
        ],
        { actionType: ActionType.createGroup }
      );
      expect(polygonUtils.setPolygonPositionBasedOnPoints).toHaveBeenCalledWith(
        expect.objectContaining({
          points: [points[0], points[1], points[2]],
        })
      );
    });

    it('should save polygon and move to main canvas', () => {
      spyResults.canvas.getPointer = points[0];
      tool.onMouseUp(event);

      spyResults.canvas.getPointer = points[1];
      tool.onMouseMove(event);
      tool.onMouseUp(event);

      spyResults.canvas.getPointer = points[2];
      tool.onMouseMove(event);
      tool.onMouseUp(event);

      tool.endRun();

      expect(utilities.moveToMainCanvas).toHaveBeenCalledWith(
        expect.objectContaining({
          type: AnnotationType.polygon,
          groupType: AnnotationGroupType.polygon,
        })
      );
      expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledWith(
        [expect.objectContaining({ type: AnnotationType.polygon })],
        { actionType: ActionType.createGroup }
      );
      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('cancelRun', () => {
    it('should cancel run and remove pending objects', () => {
      spyResults.canvas.getPointer = points[0];
      tool.onMouseUp(event);

      const vertex = jest.spyOn(canvas, 'add').mock.calls[0][0];
      const line = jest.spyOn(canvas, 'add').mock.calls[1][0];

      const result = tool.cancelRun({ isExternal: true });

      const objectsToRemove = jest.spyOn(canvas, 'remove').mock.calls;

      expect(objectsToRemove[0][0]).toEqual(undefined);
      expect(objectsToRemove[1][0]).toEqual(vertex);
      expect(objectsToRemove[1][1]).toEqual(line);
      expect(objectsToRemove[2][0]).toEqual(ActiveCanvas.line1Text);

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

      const addCanvasCalls = (canvas.add as jest.Mock).mock.calls;
      const vertex = addCanvasCalls[0][0];
      const line = addCanvasCalls[1][0];

      expect(vertex).not.toBeNull();
      expect(line).not.toBeNull();

      expect(vertex.type).toEqual('polyVertex');
      expect(line.type).toEqual('line');

      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledTimes(1);

      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(line);

      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledExactlyOnceWith([]);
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
      spyResults.PolarUtils.getPolarCoords = polarPoint;
      spyResults.canvas.getPointer = movedPoint;
      localizationUtilities.localizeNumber = jest.fn().mockReturnValue('224.10ft');

      tool.onMouseMove(event);

      // fire mouseUp event in other point
      const mouseUpPoint = { x: 123, y: 456 };
      spyResults.canvas.getPointer = mouseUpPoint;
      tool.onMouseUp(event);

      const addCanvasCalls = (canvas.add as jest.Mock).mock.calls;
      const addCanvasCallCount = addCanvasCalls.length;

      const latestVertex = addCanvasCalls[addCanvasCallCount - 2][0];
      const latestLine = addCanvasCalls[addCanvasCallCount - 1][0] as any;

      expect(latestVertex).not.toBeNull();
      expect(latestLine).not.toBeNull();

      expect(latestVertex.type).toEqual('polyVertex');
      expect(latestLine.type).toEqual('line');

      expect(latestLine.x1).toEqual(polarPoint.x);
      expect(latestLine.y1).toEqual(polarPoint.y);

      expect(latestVertex.left).toEqual(polarPoint.x);
      expect(latestVertex.top).toEqual(polarPoint.y);
    });

    it('should build line without opacity override', () => {
      const firstPoint = points[0];
      spyResults.canvas.getPointer = firstPoint;
      tool.onMouseUp(event);

      expect(objectFactory.buildLine).toHaveBeenCalled();
      const options = jest.spyOn(objectFactory, 'buildLine').mock.lastCall[0];
      expect(options.opacity).not.toBeDefined();
    });

    it('should build polyVertex without opacity override', () => {
      const firstPoint = points[0];
      spyResults.canvas.getPointer = firstPoint;
      tool.onMouseUp(event);

      expect(objectFactory.buildPolyVertex).toHaveBeenCalled();
      const options = jest.spyOn(objectFactory, 'buildPolyVertex').mock.lastCall[0];
      expect(options.opacity).not.toBeDefined();
    });

    it('should set and render perimeter and area for polygon on every click', () => {
      spyResults.canvas.getPointer = points[0];
      tool.onMouseUp(event);

      expect(calculate.setAndRenderPolygonPerimeter).not.toHaveBeenCalled();
      expect(calculate.setAndRenderPolygonArea).not.toHaveBeenCalled();

      spyResults.canvas.getPointer = points[1];
      tool.onMouseMove(event);
      tool.onMouseUp(event);

      expect(calculate.setAndRenderPolygonPerimeter).not.toHaveBeenCalled();
      expect(calculate.setAndRenderPolygonArea).not.toHaveBeenCalled();

      spyResults.canvas.getPointer = points[2];
      tool.onMouseMove(event);
      tool.onMouseUp(event);

      expect(calculate.setAndRenderPolygonPerimeter).toHaveBeenCalled();
      expect(calculate.setAndRenderPolygonArea).toHaveBeenCalled();

      expect(calculate.setAndRenderPolygonPerimeter).toHaveBeenCalledWith(
        expect.objectContaining({
          groupId: 'testGuid',
          groupType: AnnotationGroupType.polygon,
          type: AnnotationType.polygon,
          points: [points[0], points[1], points[2]],
          strokeDashArray: [0, 0],
          objectCaching: false,
        }),
        false
      );
      expect(calculate.setAndRenderPolygonArea).toHaveBeenCalledWith(
        expect.objectContaining({
          groupId: 'testGuid',
          groupType: AnnotationGroupType.polygon,
          type: AnnotationType.polygon,
          points: [points[0], points[1], points[2]],
          strokeDashArray: [0, 0],
          objectCaching: false,
        }),
        false
      );
    });
  });

  describe('onMouseMove', () => {
    it('should set coords x2, y2 for line', () => {
      const firstPoint = points[0];
      spyResults.canvas.getPointer = firstPoint;
      tool.onMouseUp(event);

      const line = jest.spyOn(canvas, 'add').mock.calls[1][0] as any;

      expect(line.x1).toBe(firstPoint.x);
      expect(line.x2).toBe(firstPoint.x);
      expect(line.y1).toBe(firstPoint.y);
      expect(line.y2).toBe(firstPoint.y);

      localizationUtilities.localizeNumber = jest.fn().mockReturnValue('123.56ft');
      // move mouse to second point
      const secondPoint = points[1];
      spyResults.PolarUtils.getPolarCoords = secondPoint;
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
      const line = jest.spyOn(canvas, 'add').mock.calls[1][0] as any;

      expect(line.x1).toBe(firstPoint.x);
      expect(line.x2).toBe(firstPoint.x);
      expect(line.y1).toBe(firstPoint.y);
      expect(line.y2).toBe(firstPoint.y);
      localizationUtilities.localizeNumber = jest.fn().mockReturnValue('543.78ft');

      // move mouse to second point
      const secondPoint = points[1];

      spyResults.PolarUtils.getPolarCoords = secondPoint;
      tool.onMouseMove(event);

      expect(line.x2).toBe(secondPoint.x);
      expect(line.y2).toBe(secondPoint.y);

      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should draw and update polygon position', () => {
      spyResults.canvas.getPointer = points[0];
      tool.onMouseUp(event);

      spyResults.canvas.getPointer = points[1];
      tool.onMouseMove(event);
      tool.onMouseUp(event);

      expect(canvas.remove).toHaveBeenCalled();

      spyResults.canvas.getPointer = points[2];
      tool.onMouseMove(event);
      tool.onMouseUp(event);

      expect(objectFactory.buildPolygon).toHaveBeenCalledWith(
        {
          detailScaleMultiplier: undefined,
          groupId: 'testGuid',
          groupType: AnnotationGroupType.polygon,
          strokeDashArray: [0, 0],
          workspaceId: undefined,
        },
        [points[0]]
      );
      expect(calculate.setAndRenderPolygonPerimeter).toHaveBeenCalledWith(
        expect.objectContaining({ type: AnnotationType.polygon }),
        false
      );
      expect(calculate.setAndRenderPolygonArea).toHaveBeenCalledWith(
        expect.objectContaining({ type: AnnotationType.polygon }),
        false
      );
      expect(canvas.add).toHaveBeenCalledWith(
        expect.objectContaining({
          groupId: 'testGuid',
          groupType: AnnotationGroupType.polygon,
          type: AnnotationType.polygon,
          points: [points[0], points[1], points[2]],
          strokeDashArray: [0, 0],
          objectCaching: false,
        })
      );

      spyResults.canvas.getPointer = points[3];
      tool.onMouseMove(event);
      tool.onMouseUp(event);

      expect(polygonUtils.setPolygonPositionBasedOnPoints).toHaveBeenCalledWith(
        expect.objectContaining({
          groupId: 'testGuid',
          groupType: AnnotationGroupType.polygon,
          type: AnnotationType.polygon,
          points: [points[0], points[1], points[2], points[3]],
          strokeDashArray: [0, 0],
          objectCaching: false,
        })
      );
    });
  });

  describe('undoInRun', () => {
    const event = { e: new MouseEvent('test', { button: 0 }) };

    beforeEach(() => {
      jest.spyOn(ObjectUtils, 'destroy').mockClear();
    });

    it('should remove the last line and vertex and update current run annotation group', () => {
      spyResults.canvas.getPointer = points[0];
      tool.onMouseUp(event);
      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledExactlyOnceWith([]);

      spyResults.canvas.getPointer = points[1];
      tool.onMouseMove(event);

      jest.spyOn(fabricAnnotationUtils, 'setCurrentAnnotationGroup').mockClear();
      tool.onMouseUp(event);
      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledExactlyOnceWith([]);

      spyResults.canvas.getPointer = points[2];
      tool.onMouseMove(event);

      jest.spyOn(fabricAnnotationUtils, 'setCurrentAnnotationGroup').mockClear();
      tool.onMouseUp(event);
      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledExactlyOnceWith([
        expect.objectContaining({ type: AnnotationType.polygon }),
      ]);

      const addedCalls = (canvas.add as jest.Mock).mock.calls;
      const lastVertexBeforeUndo = addedCalls[addedCalls.length - 2][0];
      const lastLineBeforeUndo = addedCalls[addedCalls.length - 1][0];

      jest.spyOn(fabricAnnotationUtils, 'setCurrentAnnotationGroup').mockClear();
      tool.undoInRun();

      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(2);
      expect(ObjectUtils.destroy).toHaveBeenCalledWith(lastLineBeforeUndo);
      expect(ObjectUtils.destroy).toHaveBeenCalledWith(lastVertexBeforeUndo);

      expect(cursorEventsProcessor.getMostRecentPointer).toHaveBeenCalled();
      expect(canvas.requestRenderAll).toHaveBeenCalled();
      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledExactlyOnceWith([]);
    });

    it('should reset the run if only one point and line remain after undo', () => {
      (canvas.getPointer as jest.Mock).mockReturnValueOnce(points[0]);
      tool.onMouseUp(event);

      const addedCalls = (canvas.add as jest.Mock).mock.calls;
      const vertexToRemove = addedCalls[0][0];
      const lineToRemove = addedCalls[1][0];

      tool.undoInRun();

      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(2);
      expect(ObjectUtils.destroy).toHaveBeenCalledWith(lineToRemove);
      expect(ObjectUtils.destroy).toHaveBeenCalledWith(vertexToRemove);

      expect(canvas.remove).toHaveBeenCalledWith(...[]);
      expect(canvas.remove).toHaveBeenCalledWith(ActiveCanvas.line1Text);
      expect(canvas.remove).toHaveBeenCalledTimes(3);

      expect(canvas.requestRenderAll).toHaveBeenCalledTimes(1);

      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledWith([]);
    });

    it('should cancel the run if undo is performed when no objects have been added', () => {
      const cancelRunSpy = jest.spyOn(tool, 'cancelRun');
      tool.undoInRun();

      expect(cancelRunSpy).toHaveBeenCalledWith({ isExternal: false });
      expect(ObjectUtils.destroy).not.toHaveBeenCalled();
    });

    it('should recalculate polygon perimeter and area after undo when polygon exists', () => {
      spyResults.canvas.getPointer = points[0];
      tool.onMouseUp(event);

      spyResults.canvas.getPointer = points[1];
      tool.onMouseMove(event);
      tool.onMouseUp(event);

      spyResults.canvas.getPointer = points[2];
      tool.onMouseMove(event);
      tool.onMouseUp(event);

      spyResults.canvas.getPointer = points[3];
      tool.onMouseMove(event);
      tool.onMouseUp(event);

      jest.spyOn(calculate, 'setAndRenderPolygonPerimeter').mockClear();
      jest.spyOn(calculate, 'setAndRenderPolygonArea').mockClear();

      tool.undoInRun();

      expect(calculate.setAndRenderPolygonPerimeter).toHaveBeenCalledWith(
        expect.objectContaining({ type: AnnotationType.polygon }),
        false
      );
      expect(calculate.setAndRenderPolygonArea).toHaveBeenCalledWith(
        expect.objectContaining({ type: AnnotationType.polygon }),
        false
      );
    });

    it('should not recalculate polygon perimeter and area when resetting run after undo', () => {
      spyResults.canvas.getPointer = points[0];
      tool.onMouseUp(event);

      spyResults.canvas.getPointer = points[1];
      tool.onMouseMove(event);
      tool.onMouseUp(event);

      jest.spyOn(calculate, 'setAndRenderPolygonPerimeter').mockClear();
      jest.spyOn(calculate, 'setAndRenderPolygonArea').mockClear();

      tool.undoInRun();

      expect(calculate.setAndRenderPolygonPerimeter).not.toHaveBeenCalled();
      expect(calculate.setAndRenderPolygonArea).not.toHaveBeenCalled();
    });
  });
});
