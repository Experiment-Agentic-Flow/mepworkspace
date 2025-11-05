import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasTool, MiscFabricGroupType, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { SelectionRectangleService } from '../../services/selection-rectangle.service';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import WorkspaceUtil from '../core/utilities.workspace';
import { SelectionRectangleToolHandler } from './selection-rectangle.tool-handler';

describe('SelectionRectangleToolHandler', () => {
  let spyResult: any;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;
  let tool: SelectionRectangleToolHandler;
  let canvas: fabric.Canvas;
  let calculate: Calculate;
  let selectionRectangleService: SelectionRectangleService;

  beforeEach(() => {
    canvas = FabricCanvasMock.getCanvas();
    canvas.getPointer = jest.fn().mockImplementation((e: MouseEvent) => ({ x: e.clientX + 500, y: e.clientY + 1000 }));

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: MiscFabricGroupType.selectionRectangle } as CanvasTool);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    selectionRectangleService = MockService(SelectionRectangleService, {
      saveSelectionRectangle: jest.fn(),
    });
    spyOnAllFunctions(selectionRectangleService);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil);
    jest.spyOn(workspaceUtil, 'getDetailScale').mockReturnValue({} as any);

    calculate = MockService(Calculate);
    spyOnAllFunctions(calculate);

    jest.spyOn(ObjectUtils, 'generateGuid');

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);
    jest
      .spyOn(objectFactory, 'buildRectangle')
      .mockImplementation((options: any, top: number, left: number, width: number, height: number) => {
        spyResult.ObjectFactory.buildRectangle.top = top;
        spyResult.ObjectFactory.buildRectangle.left = left;
        spyResult.ObjectFactory.buildRectangle.width = width;
        spyResult.ObjectFactory.buildRectangle.height = height;
        spyResult.ObjectFactory.buildRectangle.isValidSize = jest.fn().mockName('obj.isValidSize');

        return spyResult.ObjectFactory.buildRectangle;
      });

    spyResult = {
      ObjectFactory: {
        buildRectangle: AnnotationsHelper.generateAnnotationObject({
          type: 'rect',
          groupType: AnnotationGroupType.rectangle,
        }),
      },
    };

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: Calculate, useValue: calculate },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
        { provide: SelectionRectangleService, useValue: selectionRectangleService },
      ],
    }).inject(SelectionRectangleToolHandler);
    tool.initialize(canvas);

    ActiveMode.isPanning = false;
  });

  describe('isActive', () => {
    it('should return false if tool name is not selectionRectangle', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));
      const result = tool.isActive();

      expect(result).toBe(false);
    });

    it('should return false if mode name has value MODES.pan', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);
      const result = tool.isActive();

      expect(result).toBe(false);
    });

    it('should return true if tool name is selectionRectangle and mode name is not MODES.pan', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: MiscFabricGroupType.selectionRectangle } as CanvasTool));
      const result = tool.isActive();

      expect(result).toBe(true);
    });

    it('should return false if ActiveMode.IsPanning is true', () => {
      ActiveMode.isPanning = true;
      const result = tool.isActive();

      expect(result).toEqual(false);
    });
  });

  describe('onMouseDown', () => {
    it('should add a rectangle object', () => {
      ObjectUtils.generateGuid = jest.fn().mockReturnValue('newGuid');

      tool.onMouseDown({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });

      expect(canvas.getPointer).toHaveBeenCalled();
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalled();
      expect(canvas.add).toHaveBeenCalled();
    });
  });

  describe('onMouseUp', () => {
    it('if drawn rectangle size is NOT valid, it should remove the object and reset the run', () => {
      tool.onMouseDown({ e: new MouseEvent('test', { clientX: 50, clientY: 100 }) });

      spyResult.ObjectFactory.buildRectangle.isValidSize = jest.fn().mockReturnValue(false);
      tool.onMouseUp();

      const rectangle = jest.spyOn(canvas, 'add').mock.lastCall[0];
      expect(canvas.remove).toHaveBeenCalledWith(rectangle);

      expect(sharedGraphicalTakeoffFacade.resetActiveTool).not.toHaveBeenCalled();
      jest.spyOn(canvas, 'add').mockClear();
      tool.onMouseDown({ e: new MouseEvent('test', { clientX: 10, clientY: 40 }) });
      expect(canvas.add).toHaveBeenCalled(); // mouse down adding to canvas again proves we reset the run correctly
    });

    it('if drawn rectangle size is valid, it should call moveToMainCanvas', () => {
      tool.onMouseDown({ e: new MouseEvent('test', { clientX: 50, clientY: 100 }) });

      spyResult.ObjectFactory.buildRectangle.isValidSize = jest.fn().mockReturnValue(true);
      tool.onMouseUp();

      const rectangle = jest.spyOn(canvas, 'add').mock.lastCall[0];

      expect(canvas.requestRenderAll).toHaveBeenCalled();
      expect(canvas.remove).toHaveBeenCalledWith(rectangle);
      expect(rectangle.setCoords).toHaveBeenCalled();
      expect(utilities.moveToMainCanvas).toHaveBeenCalledWith(rectangle);
    });
  });

  describe('onMouseMove', () => {
    it('should do nothing if onMouseDown was not called', () => {
      tool.onMouseMove({ e: new MouseEvent('test') });

      expect(canvas.getPointer).not.toHaveBeenCalled();
      expect(calculate.setRectangleDimensions).not.toHaveBeenCalled();
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    describe('if onMouseDown was called', () => {
      it('if alt key is false it should resize rectangle to mouse coord', () => {
        tool.onMouseDown({ e: new MouseEvent('test', { clientX: 50, clientY: 100 }) });
        tool.onMouseMove({ e: new MouseEvent('test', { clientX: 70, clientY: 150, altKey: false }) });

        const rectangle = jest.spyOn(canvas, 'add').mock.lastCall[0];
        expect(rectangle.left).toBe(560);
        expect(rectangle.top).toBe(1125);
        expect(calculate.setRectangleDimensions).toHaveBeenCalledWith(rectangle, 20, 50);
        expect(canvas.requestRenderAll).toHaveBeenCalled();
      });

      it('if alt key is true, it should resize rectangle from mouse coord', () => {
        tool.onMouseDown({ e: new MouseEvent('test', { clientX: 50, clientY: 100 }) });
        tool.onMouseMove({ e: new MouseEvent('test', { clientX: 70, clientY: 150, altKey: true }) });

        const rectangle = jest.spyOn(canvas, 'add').mock.lastCall[0];
        expect(rectangle.left).toBe(550);
        expect(rectangle.top).toBe(1100);
        expect(calculate.setRectangleDimensions).toHaveBeenCalledWith(rectangle, 40, 100);
        expect(canvas.requestRenderAll).toHaveBeenCalled();
      });
    });
  });

  describe('cancelRun', () => {
    it('should call Utilities.resetActiveTool', () => {
      tool.cancelRun({ isExternal: false });

      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
    });
  });

  
});
