import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import {
  CANVAS_CALLBACK_NAME,
  CanvasTool,
  ManualAlignStep,
  MiscFabricGroupType,
  MODES,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import CallbackInvoker from '../core/callback-invoker';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { ManualDrawingAlignToolHandler } from './manual-drawing-align.tool-handler';

describe('ManualDrawingAlignToolHandler', () => {
  let tool: ManualDrawingAlignToolHandler;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;

  beforeEach(() => {
    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: MiscFabricGroupType.manualDrawingAlign } as CanvasTool);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
      ],
    }).inject(ManualDrawingAlignToolHandler);
    tool.initialize(ActiveCanvas.canvas);

    ActiveMode.isPanning = false;

    CallbackInvoker.invoke = () => {};
    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeNotify');
    spyOn(CallbackInvoker, 'invokeCancelRunCallback');
    spyOn(ObjectUtils, 'destroy');
  });

  afterEach(() => {
    ActiveRun.run = [];
  });

  describe('isActive', () => {
    it('should only return true if active tool is compare point group and is not panning', () => {
      const canvasTool = signal({ name: MiscFabricGroupType.manualDrawingAlign } as CanvasTool);
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool', 'get').and.returnValue(canvasTool);
      ActiveMode.isPanning = false;
      expect(tool.isActive()).toBe(true);

      ActiveMode.isPanning = true;
      expect(tool.isActive()).toBe(false);

      const canvasModeSpy = spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasMode', 'get').and.returnValue(
        signal<MODES>(MODES.pan)
      );
      ActiveMode.isPanning = false;
      expect(tool.isActive()).toBe(false);

      canvasTool.set({ name: AnnotationGroupType.manualCountTakeoff });
      canvasModeSpy.and.returnValue(signal<MODES>(MODES.select));
      ActiveMode.isPanning = false;
      expect(tool.isActive()).toBe(false);
    });
  });

  describe('onMouseUp', () => {
    describe('if secondary button (right click) was pressed', () => {
      it('should do nothing', () => {
        const event = new MouseEvent('test', { button: 2 });
        spyOn(fabric, 'loadSVGFromURL');
        tool.onMouseUp({ e: event });
        expect(fabric.loadSVGFromURL).not.toHaveBeenCalled();
      });
    });

    describe('if main button (left click) was pressed', () => {
      it('should do nothing if user has placed 2 points on the canvas', () => {
        const event = new MouseEvent('test', { button: 0 });
        ActiveCanvas.manualAlignStep = ManualAlignStep.step1;
        spyOn(fabric, 'loadSVGFromURL');
        const getObjectsSpy = ActiveCanvas.canvas.getObjects as jasmine.Spy;
        getObjectsSpy.and.returnValue(<any>[
          { id: '1', name: ManualAlignStep.step1 },
          { id: '2', name: ManualAlignStep.step1 },
        ]);

        tool.onMouseUp({ e: event });

        expect(getObjectsSpy).toHaveBeenCalled();
        expect(fabric.loadSVGFromURL).not.toHaveBeenCalled();
      });

      it('should do nothing if manual align step is null', () => {
        const event = new MouseEvent('test', { button: 0 });
        ActiveCanvas.manualAlignStep = null;
        spyOn(fabric, 'loadSVGFromURL');
        const getObjectsSpy = ActiveCanvas.canvas.getObjects as jasmine.Spy;

        tool.onMouseUp({ e: event });

        expect(getObjectsSpy).not.toHaveBeenCalled();
        expect(fabric.loadSVGFromURL).not.toHaveBeenCalled();
      });

      it('should load Gps SVG Icon if user has placed less than 2 points on the canvas', () => {
        const event = new MouseEvent('test', { button: 0 });
        ActiveCanvas.manualAlignStep = ManualAlignStep.step1;
        ActiveRun.run = null;
        const pointGroup = <any>[{ id: '3', name: '', top: 12, left: 15.56 }];

        const point = <any>{
          id: '3',
          name: '',
          scaleToWidth() {},
          scaleToHeight() {},
        };

        (objectFactory.buildPathGroup as jasmine.Spy).and.returnValue(point);
        const pointerCoords = { x: 45, y: 23 };
        (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.returnValue(pointerCoords);

        spyOn(fabric, 'loadSVGFromURL').and.callFake((url, callback) => {
          callback(pointGroup, {});
        });

        const getObjectsSpy = ActiveCanvas.canvas.getObjects as jasmine.Spy;
        getObjectsSpy.and.returnValue(<any>[
          { id: '1', name: ManualAlignStep.step1 },
          { id: '2', name: 'not step 1' },
        ]);

        const expectedResult = <any>[
          jasmine.objectContaining({ id: '1', name: ManualAlignStep.step1 }),
          jasmine.objectContaining({ id: '3', name: ManualAlignStep.step1 }),
        ];

        tool.onMouseUp({ e: event });

        expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.getCurrentRunCallBack, {
          manualAlignStep: ManualAlignStep.step1,
          currentRun: expectedResult,
        });
        expect(getObjectsSpy).toHaveBeenCalled();
        expect(fabric.loadSVGFromURL).toHaveBeenCalled();
        expect(ActiveRun.run).toEqual(expectedResult);
        expect(objectFactory.buildPathGroup).toHaveBeenCalledWith(
          {
            groupId: '',
            groupType: MiscFabricGroupType.manualDrawingAlign,
            ordinal: 0,
            counted: true,
            decorationText: null,
            takeoffId: null,
            pointText: null,
          },
          pointGroup,
          pointerCoords
        );
      });
    });
  });

  describe('endRun', () => {
    it('should call cancelRun', () => {
      spyOn(tool, 'cancelRun');

      tool.endRun();

      expect(tool.cancelRun).toHaveBeenCalledWith({ isExternal: false });
    });
  });

  describe('undoInRun', () => {
    it('should remove the last added point in the current manual align step from the canvas', () => {
      ActiveRun.run = null;
      ActiveCanvas.manualAlignStep = ManualAlignStep.step1;
      const getObjectsSpy = ActiveCanvas.canvas.getObjects as jasmine.Spy;
      getObjectsSpy.and.returnValue(<any>[
        { id: '1', name: ManualAlignStep.step1 },
        { id: '2', name: ManualAlignStep.step1 },
        { id: '3', name: ManualAlignStep.step2 },
      ]);
      (ActiveCanvas.canvas.requestRenderAll as jasmine.Spy).calls.reset();
      (ActiveCanvas.canvas.remove as jasmine.Spy).calls.reset();

      tool.undoInRun();

      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.getCurrentRunCallBack, {
        manualAlignStep: ManualAlignStep.step1,
        currentRun: [{ id: '1', name: ManualAlignStep.step1 }],
      });
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(<any>{ id: '2', name: ManualAlignStep.step1 });
      expect(ObjectUtils.destroy).toHaveBeenCalled();
      expect(ActiveRun.run).toEqual([{ id: '1', name: ManualAlignStep.step1 }]);
    });

    it('should not remove the last added point if there are no points added in the current step', () => {
      ActiveCanvas.manualAlignStep = ManualAlignStep.step1;
      const getObjectsSpy = ActiveCanvas.canvas.getObjects as jasmine.Spy;
      getObjectsSpy.and.returnValue(<any>[
        { id: '1', name: ManualAlignStep.step2 },
        { id: '2', name: ManualAlignStep.step2 },
      ]);
      (ActiveCanvas.canvas.requestRenderAll as jasmine.Spy).calls.reset();
      (ActiveCanvas.canvas.remove as jasmine.Spy).calls.reset();

      tool.undoInRun();

      expect(CallbackInvoker.invoke).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.remove).not.toHaveBeenCalled();
      expect(ObjectUtils.destroy).not.toHaveBeenCalled();
    });
  });

  describe('cancelRun', () => {
    let event: MouseEvent;
    beforeEach(() => {
      event = new MouseEvent('test');
      ActiveCanvas.manualAlignStep = ManualAlignStep.step1;
      spyOn(fabric, 'loadSVGFromURL');
      const getObjectsSpy = ActiveCanvas.canvas.getObjects as jasmine.Spy;
      getObjectsSpy.and.returnValue(<any>[
        { id: '1', name: ManualAlignStep.step1 },
        { id: '2', name: 'not step 1' },
      ]);
    });

    [true, false].forEach((external) => {
      it('should invoke cancelRunCallBack and reset ActiveRun', () => {
        tool.onMouseUp({ e: event });

        (ActiveCanvas.canvas.requestRenderAll as jasmine.Spy).calls.reset();

        const result = tool.cancelRun({ isExternal: external });

        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);
        expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalledTimes(1);
        expect(result).toEqual({
          isExternal: external,
          groupId: '',
        });
        expect(ActiveRun.run.length).toEqual(0);
      });
    });
  });
});
