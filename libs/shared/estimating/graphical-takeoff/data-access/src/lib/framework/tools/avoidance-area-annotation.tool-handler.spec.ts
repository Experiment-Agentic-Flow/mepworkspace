import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActionType, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import {
  CanvasTool,
  FabricAvoidanceAreaAnnotation,
  MODES,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoService } from '@jsverse/transloco';
import { Canvas } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../..';
import Constants from '../config/constants';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import { CursorEventsProcessor } from '../events/cursor-events.processor';
import { FabricAnnotationUtils } from '../utils/fabric-annotation-utils';
import { AvoidanceAreaAnnotationToolHandler } from './avoidance-area-annotation.tool-handler';

describe('AvoidanceAreaAnnotationToolHandler', () => {
  let tool: AvoidanceAreaAnnotationToolHandler;

  let canvas: Canvas;

  let annotationSaveProcessor: AnnotationSaveProcessor;
  let cursorEventsProcessor: CursorEventsProcessor;
  let fabricAnnotationUtils: FabricAnnotationUtils;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let translocoService: TranslocoService;
  let utilities: Utilities;

  beforeEach(() => {
    annotationSaveProcessor = MockService(AnnotationSaveProcessor, {
      saveAnnotationObjects: jest.fn().mockName('saveAnnotationObjects').mockImplementation(),
    });

    cursorEventsProcessor = MockService(CursorEventsProcessor);
    spyOnAllFunctions(cursorEventsProcessor);

    fabricAnnotationUtils = MockService(FabricAnnotationUtils, {
      setCurrentAnnotationGroup: jest.fn(),
    });

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: AnnotationGroupType.avoidanceArea } as CanvasTool);
      },
      loadedAnnotations: signal([]),
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    translocoService = MockService(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((key) => key);

    canvas = {
      add: jest.fn().mockName('canvas.add'),
      remove: jest.fn().mockName('canvas.remove'),
      getPointer: jest
        .fn()
        .mockName('canvas.requestRenderAll')
        .mockImplementation(() => ({ x: 37, y: 240 })),
      requestRenderAll: jest.fn().mockName('canvas.requestRenderAll'),
    } as any;

    jest.spyOn(PolarUtils, 'isPolarActive').mockReturnValue(false);
    jest.spyOn(PolarUtils, 'getPolarCoords').mockImplementation(() => ({ x: 137, y: 1240 }));

    jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValue('unique-group-id');
    jest.spyOn(ObjectUtils, 'destroy').mockImplementation();

    ActiveMode.isPanning = false;

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: CursorEventsProcessor, useValue: cursorEventsProcessor },
        { provide: FabricAnnotationUtils, useValue: fabricAnnotationUtils },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: TranslocoService, useValue: translocoService },
        { provide: Utilities, useValue: utilities },
      ],
    }).inject(AvoidanceAreaAnnotationToolHandler);

    tool.initialize(canvas);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('isActive', () => {
    it(`should return true when the canvas tool is ${AnnotationGroupType.avoidanceArea}`, () => {
      const result = tool.isActive();
      expect(result).toBe(true);
    });

    it(`should return false when the canvas tool is not ${AnnotationGroupType.avoidanceArea}`, () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: 'not' + AnnotationGroupType.avoidanceArea } as CanvasTool));

      const result = tool.isActive();
      expect(result).toBe(false);
    });

    it('should return false if ActiveMode.isPanning is true', () => {
      ActiveMode.isPanning = true;
      expect(tool.isActive()).toBe(false);
    });

    it('should return false if the canvas mode is pan', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockImplementation(signal(MODES.pan));
      expect(tool.isActive()).toBe(false);
    });
  });

  describe('onMouseUp', () => {
    it('should do nothing if the mouse button is not left button', () => {
      const event = { e: { button: 1 } };
      tool.onMouseUp(event);

      expect(sharedGraphicalTakeoffFacade.canvasTool).not.toHaveBeenCalled();
      expect(objectFactory.buildLine).not.toHaveBeenCalled();
      expect(canvas.add).not.toHaveBeenCalled();
    });

    it('should create a line and add it to the canvas on left mouse button up', () => {
      const event = { e: { button: 0 } };
      const mockLine: any = {
        id: 'line1',
        x1: 37,
        y1: 240,
        x2: 37,
        y2: 240,
        set: jest.fn(),
        setCoords: jest.fn(),
      };
      (objectFactory.buildLine as jest.Mock).mockReturnValue(mockLine);

      tool.onMouseUp(event);

      expect(ObjectUtils.generateGuid).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.canvasTool).toHaveBeenCalled();
      expect(canvas.getPointer).toHaveBeenCalledWith(event.e);
      expect(objectFactory.buildLine).toHaveBeenCalled();
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(mockLine);
      expect(canvas.add).toHaveBeenCalledExactlyOnceWith(mockLine);
      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledExactlyOnceWith([]);
    });

    it('should set pointer to polar coordinates if polar is active', () => {
      jest.spyOn(PolarUtils, 'isPolarActive').mockReturnValue(true);
      const event = { e: { button: 0 } };
      const mockLine: any = {
        id: 'line1',
        x1: 1,
        y1: 2,
        x2: 3,
        y2: 4,
      };
      (objectFactory.buildLine as jest.Mock).mockReturnValue(mockLine);

      tool.onMouseUp(event);
      tool.onMouseUp(event);

      expect(canvas.getPointer).toHaveBeenCalledWith(event.e);
      expect(PolarUtils.isPolarActive).toHaveBeenCalledTimes(2);
      expect(objectFactory.buildLine).toHaveBeenCalledTimes(2);

      const buildLineCalls = (objectFactory.buildLine as jest.Mock).mock.calls;
      const firstCallArgs = buildLineCalls[0][1];
      expect(firstCallArgs).toEqual([37, 240, 37, 240]);

      const lastCallArgs = buildLineCalls[1][1];
      expect(lastCallArgs).toEqual([3, 4, 3, 4]);
    });

    it('should set current annotation group from polygon when valid', () => {
      const event = { e: { button: 0 } };
      const mockLine: any = {
        id: 'line1',
        x1: 37,
        y1: 240,
        x2: 37,
        y2: 240,
        set: jest.fn(),
        setCoords: jest.fn(),
      };
      (objectFactory.buildLine as jest.Mock).mockReturnValue(mockLine);

      const polygon = { id: 'polygon1' } as any as FabricAvoidanceAreaAnnotation;
      jest.spyOn(objectFactory, 'buildAvoidanceArea').mockReturnValue(polygon);

      tool.onMouseUp(event);
      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledExactlyOnceWith([]);

      jest.spyOn(fabricAnnotationUtils, 'setCurrentAnnotationGroup').mockClear();
      tool.onMouseUp(event);
      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledExactlyOnceWith([]);

      jest.spyOn(fabricAnnotationUtils, 'setCurrentAnnotationGroup').mockClear();
      tool.onMouseUp(event);
      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledExactlyOnceWith([polygon]);

      jest.spyOn(fabricAnnotationUtils, 'setCurrentAnnotationGroup').mockClear();
      tool.undoInRun();
      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledExactlyOnceWith([]);
    });
  });

  describe('onMouseMove', () => {
    it('should do nothing if run has not started', () => {
      const event = { e: {} };
      tool.onMouseMove(event);
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    it('should move the line to the pointer position if run has started', () => {
      // First, start the run by simulating a mouse up event
      const mouseUpEvent = { e: { button: 0 } };
      const mockLine: any = {
        id: 'line1',
        x1: 1,
        y1: 2,
        x2: 3,
        y2: 4,
        set: jest.fn(),
        setCoords: jest.fn(),
      };
      (objectFactory.buildLine as jest.Mock).mockReturnValue(mockLine);

      tool.onMouseUp(mouseUpEvent);

      // Now simulate mouse move
      const mouseMoveEvent = { e: {} };
      tool.onMouseMove(mouseMoveEvent);

      expect(mockLine.set).toHaveBeenCalledWith({ x2: 137, y2: 1240, scaleX: 1, scaleY: 1 });
      expect(mockLine.setCoords).toHaveBeenCalled();

      expect(PolarUtils.getPolarCoords).toHaveBeenCalledExactlyOnceWith({ x: 37, y: 240 }, 1, 2);
      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('onKeyDown', () => {
    it('should end run on Enter key press', () => {
      const event = { which: Constants.KEY_CODES.Enter };
      const endRunSpy = jest.spyOn(tool, 'endRun').mockImplementation();
      const cancelRunSpy = jest.spyOn(tool, 'cancelRun').mockImplementation();

      tool.onKeyDown(event);

      expect(endRunSpy).toHaveBeenCalled();
      expect(cancelRunSpy).not.toHaveBeenCalled();
    });

    it('should cancel run on Escape key press', () => {
      const event = { which: Constants.KEY_CODES.Escape };
      const endRunSpy = jest.spyOn(tool, 'endRun').mockImplementation();
      const cancelRunSpy = jest.spyOn(tool, 'cancelRun').mockImplementation();

      tool.onKeyDown(event);

      expect(cancelRunSpy).toHaveBeenCalled();
      expect(endRunSpy).not.toHaveBeenCalled();
    });

    it('should do nothing if not Enter or Escape key press', () => {
      const event = { which: Constants.KEY_CODES.spacebar };
      const endRunSpy = jest.spyOn(tool, 'endRun').mockImplementation();
      const cancelRunSpy = jest.spyOn(tool, 'cancelRun').mockImplementation();

      tool.onKeyDown(event);

      expect(endRunSpy).not.toHaveBeenCalled();
      expect(cancelRunSpy).not.toHaveBeenCalled();
    });
  });

  describe('endRun', () => {
    it('should do nothing if do not have minimum 3 lines drawn', () => {
      const mockLine: any = { id: 'line1' };
      (objectFactory.buildLine as jest.Mock).mockReturnValue(mockLine);

      tool.onMouseUp({ e: { button: 0 } });
      tool.onMouseUp({ e: { button: 0 } });

      tool.endRun();

      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
      expect(canvas.remove).not.toHaveBeenCalled();
    });

    it('should save the annotation objects on endRun', () => {
      // First, start the run by simulating a mouse up event
      const mouseUpEvent = { e: { button: 0 } };
      const mockLine1 = { id: 'line1', set: jest.fn(), setCoords: jest.fn(), x1: 1, y1: 2, x2: 3, y2: 4 };
      const mockLine2 = { id: 'line2', set: jest.fn(), setCoords: jest.fn(), x1: 3, y1: 4, x2: 5, y2: 6 };
      const mockLineInProgress = {
        id: 'line3',
        set: jest.fn().mockImplementation((props: any) => {
          Object.assign(mockLineInProgress, props);
          return mockLineInProgress;
        }),
        setCoords: jest.fn(),
        x1: 5,
        y1: 6,
        x2: 7,
        y2: 8,
      };
      (objectFactory.buildLine as jest.Mock)
        .mockReturnValueOnce(mockLine1)
        .mockReturnValueOnce(mockLine2)
        .mockReturnValueOnce(mockLineInProgress);

      const polygon = { setCoords: jest.fn() } as any as FabricAvoidanceAreaAnnotation;
      jest.spyOn(objectFactory, 'buildAvoidanceArea').mockReturnValue(polygon);

      // have to drawn minimum 3 line
      tool.onMouseUp(mouseUpEvent);
      tool.onMouseUp(mouseUpEvent);
      tool.onMouseUp(mouseUpEvent);

      tool.endRun();

      expect(objectFactory.buildAvoidanceArea).toHaveBeenCalled();
      expect(polygon.setCoords).toHaveBeenCalled();
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(polygon);
      expect(canvas.add).toHaveBeenCalledWith(polygon);
      expect(canvas.remove).toHaveBeenCalledOnce();
      expect(utilities.moveObjectsToMainCanvas).toHaveBeenCalledWith([polygon]);
      expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledWith([polygon], {
        isNew: true,
        notify: false,
        runEnded: true,
        actionType: ActionType.createGroup,
      });
      expect(canvas.requestRenderAll).toHaveBeenCalled();
      const pointsOfPolygon = (objectFactory.buildAvoidanceArea as jest.Mock).mock.lastCall[1];
      expect(pointsOfPolygon.length).toBe(3);
      expect(pointsOfPolygon).toEqual([
        { x: 3, y: 4 },
        { x: 5, y: 6 },
        { x: 1, y: 2 },
      ]);
    });

    it('should reset the tool state after ending the run', () => {
      // First, start the run by simulating a mouse up event
      const mouseUpEvent = { e: { button: 0 } };
      const mockLine = { id: 'line1', set: jest.fn(), setCoords: jest.fn(), x1: 1, y1: 2, x2: 3, y2: 4 };
      (objectFactory.buildLine as jest.Mock).mockReturnValue(mockLine);

      const polygon = { setCoords: jest.fn() } as any as FabricAvoidanceAreaAnnotation;
      jest.spyOn(objectFactory, 'buildAvoidanceArea').mockReturnValue(polygon);

      // have to drawn minimum 3 line
      tool.onMouseUp(mouseUpEvent);
      tool.onMouseUp(mouseUpEvent);
      tool.onMouseUp(mouseUpEvent);

      tool.endRun();

      expect(canvas.remove).toHaveBeenCalledExactlyOnceWith(mockLine, mockLine, mockLine);

      // Now the run should be ended
      expect(tool['runStarted']).toBe(false);
      expect(tool['line']).toBeNull();
      expect(tool['objectsToRemove'].length).toBe(0);
    });
  });

  describe('cancelRun', () => {
    it('should remove the line from the canvas and reset state on cancelRun', () => {
      const mouseUpEvent = { e: { button: 0 } };
      const mockLine: any = { id: 'line1' };
      (objectFactory.buildLine as jest.Mock).mockReturnValue(mockLine);
      tool.onMouseUp(mouseUpEvent);

      tool.cancelRun({ isExternal: false });

      expect(canvas.remove).toHaveBeenCalledWith(mockLine);
      expect(canvas.requestRenderAll).toHaveBeenCalled();
      expect(tool['runStarted']).toBe(false);
      expect(tool['line']).toBeNull();
      expect(tool['objectsToRemove'].length).toBe(0);
    });
  });

  describe('undoInRun', () => {
    it('should cancel run if only one line exists on undoInRun', () => {
      // First, start the run by simulating a mouse up event
      const mouseUpEvent = { e: { button: 0 } };
      const mockLine: any = { id: 'line1' };
      (objectFactory.buildLine as jest.Mock).mockReturnValue(mockLine);

      tool.onMouseUp(mouseUpEvent);

      const cancelRunSpy = jest.spyOn(tool, 'cancelRun').mockImplementation();

      tool.undoInRun();

      expect(cancelRunSpy).toHaveBeenCalled();
    });

    it('should update the current run annotation group after undoing', () => {
      // First, start the run by simulating a mouse up event
      const mouseUpEvent = { e: { button: 0 } };
      const mockLine: any = { id: 'line1', set: jest.fn(), setCoords: jest.fn(), x1: 1, y1: 2, x2: 3, y2: 4 };
      const lastLine: any = { id: 'line2', set: jest.fn(), setCoords: jest.fn(), x1: 5, y1: 6, x2: 7, y2: 8 };

      (objectFactory.buildLine as jest.Mock).mockReturnValueOnce(mockLine).mockReturnValueOnce(lastLine);

      tool.onMouseUp(mouseUpEvent);
      tool.onMouseUp(mouseUpEvent); // Add a second line to allow undo

      (fabricAnnotationUtils.setCurrentAnnotationGroup as jest.Mock).mockClear();

      expect(tool['objectsToRemove'].length).toBe(2);

      tool.undoInRun();

      expect(tool['objectsToRemove'].length).toBe(1);
      expect(ObjectUtils.destroy).toHaveBeenCalledWith(lastLine);

      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledExactlyOnceWith([]);
    });
  });
});
