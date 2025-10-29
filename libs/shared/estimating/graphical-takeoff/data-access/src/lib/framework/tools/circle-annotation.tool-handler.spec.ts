import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActionType, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { CanvasTool, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import Config from '../config/config';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import WorkspaceUtil from '../core/utilities.workspace';
import { CircleAnnotationToolHandler } from './circle-annotation.tool-handler';

describe('CircleAnnotationToolHandler', () => {
  let spyResult: any;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;
  let tool: CircleAnnotationToolHandler;
  let canvas: fabric.Canvas;
  let calculate: Calculate;
  let annotationSaveProcessor: AnnotationSaveProcessor;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    canvas = FabricCanvasMock.getCanvas();
    canvas.getPointer = jest.fn().mockImplementation((e: MouseEvent) => ({ x: e.clientX + 100, y: e.clientY + 100 }));

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    calculate = MockService(Calculate);
    spyOnAllFunctions(calculate);

    annotationSaveProcessor = MockService(AnnotationSaveProcessor);
    spyOnAllFunctions(annotationSaveProcessor);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: AnnotationGroupType.circle } as CanvasTool);
      },
      get loadedDrawingScale() {
        return signal({
          scaleType: ScaleType.Imperial,
          drawingUoM: { abbreviation: 'ft' },
        } as Scale);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil);
    jest.spyOn(workspaceUtil, 'getDetailScale').mockReturnValue({} as any);

    jest.spyOn(ActiveCanvas.circleAreaText, 'set');
    jest.spyOn(ActiveCanvas.circleLengthText, 'set');

    jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValue('testGuid');

    spyResult = {
      ObjectFactory: {
        buildCircle: AnnotationsHelper.generateAnnotationObjects_circles(1, {
          groupType: AnnotationGroupType.circle,
        })[0],
      },
    };

    objectFactory.buildCircle = jest.fn().mockImplementation(() => spyResult.ObjectFactory.buildCircle);

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: Calculate, useValue: calculate },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
      ],
    }).inject(CircleAnnotationToolHandler);
    tool.initialize(canvas);

    ActiveMode.isPanning = false;
  });

  describe('isActive', () => {
    it('should return false if tool name is not circle', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));
      const result = tool.isActive();

      expect(result).toBe(false);
    });

    it('should return false if active mode is pan', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);
      const result = tool.isActive();

      expect(result).toBe(false);
    });

    it('should return true if tool name is circle and mode is not pan', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.circle }));

      const result = tool.isActive();

      expect(result).toBe(true);
    });
  });

  describe('onMouseDown', () => {
    it('should add a circle object', () => {
      tool.onMouseDown({ e: new MouseEvent('test', { clientX: 100, clientY: 100 }) });
      const circle = jest.spyOn(canvas, 'add').mock.lastCall[0];

      expect(canvas.getPointer).toHaveBeenCalled();
      expect(objectFactory.buildCircle).toHaveBeenCalled();
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(circle);
      expect(canvas.add).toHaveBeenCalledWith(circle);
      expect(circle.setCoords).toHaveBeenCalled();
    });
  });

  describe('onMouseMove', () => {
    it('should do nothing if onMouseDown was not called', () => {
      tool.onMouseMove({ e: new MouseEvent('test') });

      expect(canvas.getPointer).not.toHaveBeenCalled();
      expect(calculate.setCircleDimensions).not.toHaveBeenCalled();
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    it('should set text for area', () => {
      calculate.setCircleDimensions = jest.fn().mockImplementation((circle) => {
        circle.area = 12.34;
        circle.length = 43.21;
      });

      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingScale').mockImplementation(
        signal({
          scaleType: ScaleType.Metric,
          drawingUoM: { abbreviation: 'm' },
        } as Scale)
      );

      Config.area = 'Area';

      tool.onMouseDown({ e: new MouseEvent('test', { clientX: 100, clientY: 100 }) });
      tool.onMouseMove({ e: new MouseEvent('test', { clientX: 150, clientY: 150 }) });

      expect(utilities.displayAreaAndPerimeter).toHaveBeenCalledWith(spyResult.ObjectFactory.buildCircle);
    });

    it('should set text for perimeter', () => {
      calculate.setCircleDimensions = jest.fn().mockImplementation((circle) => {
        circle.area = 12.34;
        circle.length = 43.21;
      });
      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingScale').mockImplementation(
        signal({
          scaleType: ScaleType.Metric,
          drawingUoM: { abbreviation: 'm' },
        } as Scale)
      );
      Config.perimeter = 'Perimeter';

      tool.onMouseDown({ e: new MouseEvent('test', { clientX: 100, clientY: 100 }) });
      tool.onMouseMove({ e: new MouseEvent('test', { clientX: 150, clientY: 150 }) });

      expect(utilities.displayAreaAndPerimeter).toHaveBeenCalledWith(spyResult.ObjectFactory.buildCircle);
    });
  });

  describe('onMouseUp', () => {
    it('should remove the object if the pointer did not move', () => {
      tool.onMouseDown({ e: new MouseEvent('test', { clientX: 100, clientY: 100 }) });
      tool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 100 }) });

      const circle = jest.spyOn(canvas, 'add').mock.lastCall[0];
      expect(canvas.remove).toHaveBeenCalledWith(circle);
    });

    it('should run with the object scaled if the pointer moved', () => {
      tool.onMouseDown({ e: new MouseEvent('test', { clientX: 100, clientY: 100 }) });
      tool.onMouseUp({ e: new MouseEvent('test', { clientX: 150, clientY: 150 }) });

      const circle = jest.spyOn(canvas, 'add').mock.lastCall[0];
      expect(circle.setCoords).toHaveBeenCalled();

      expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledTimes(1);
      const [saved, options] = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls[0];
      expect(saved).toHaveLength(1);
      expect(saved[0]).toBe(circle);
      expect(options).toEqual(
        expect.objectContaining({
          isNew: true,
          notify: true,
          context: null,
          actionType: ActionType.createGroup,
        })
      );
      expect(options.actionType).toBeDefined();
    });

    it('should do nothing if run has not started', () => {
      tool.onMouseUp({ e: new MouseEvent('test', { clientX: 150, clientY: 150 }) });

      expect(canvas.getPointer).not.toHaveBeenCalled();
    });
  });

  describe('cancelRun', () => {
    it('should reset the tool state', () => {
      tool.cancelRun({ isExternal: false });

      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
    });

    it('should remove circle from canvas (cancelled between mouse down and mouse up)', () => {
      tool.onMouseDown({ e: new MouseEvent('test', { clientX: 50, clientY: 100 }) });
      const circle = jest.spyOn(canvas, 'add').mock.lastCall[0];
      circle.canvas = canvas; // simulate circle being added to canvas

      tool.cancelRun({ isExternal: false });

      expect(canvas.remove).toHaveBeenCalledWith(circle);
      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should not throw if circle does not exist (cancelled before mouse down)', () => {
      expect(() => tool.cancelRun({ isExternal: false })).not.toThrow();
    });
  });
});
