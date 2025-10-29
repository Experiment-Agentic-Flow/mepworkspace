import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { ManualAlignStep } from '@hcworkspace/shared/estimating/drawing-compare/model';
import { CanvasTool, MiscFabricGroupType, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { ManualDrawingAlignToolHandler } from './manual-drawing-align.tool-handler';

describe('ManualDrawingAlignToolHandler', () => {
  let tool: ManualDrawingAlignToolHandler;
  let annotationSaveProcessor: AnnotationSaveProcessor;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;

  beforeEach(() => {
    annotationSaveProcessor = MockService(AnnotationSaveProcessor, {
      saveAnnotationObjects: jest
        .fn()
        .mockName('annotationSaveProcessor.saveAnnotationObjects')
        .mockImplementation((objects) => objects),
      serializeAllObjects: jest
        .fn()
        .mockName('annotationSaveProcessor.serializeAllObjects')
        .mockImplementation((objects) => objects),
    });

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
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
      ],
    }).inject(ManualDrawingAlignToolHandler);
    tool.initialize(ActiveCanvas.canvas);

    ActiveMode.isPanning = false;

    jest.spyOn(ObjectUtils, 'destroy');
  });

  describe('isActive', () => {
    it('should only return true if active tool is compare point group and is not panning', () => {
      const toolSpy = jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool');
      toolSpy.mockReturnValue({ name: MiscFabricGroupType.manualDrawingAlign });
      ActiveMode.isPanning = false;
      expect(tool.isActive()).toBe(true);

      ActiveMode.isPanning = true;
      expect(tool.isActive()).toBe(false);
      const canvasModeSpy = jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);
      ActiveMode.isPanning = false;
      expect(tool.isActive()).toBe(false);

      toolSpy.mockReturnValue({ name: AnnotationGroupType.manualCountTakeoff });
      canvasModeSpy.mockReturnValue(MODES.select);
      ActiveMode.isPanning = false;
      expect(tool.isActive()).toBe(false);
    });
  });

  describe('onMouseUp', () => {
    describe('if secondary button (right click) was pressed', () => {
      it('should do nothing', () => {
        const event = new MouseEvent('test', { button: 2 });
        jest.spyOn(fabric, 'loadSVGFromURL');
        tool.onMouseUp({ e: event });
        expect(fabric.loadSVGFromURL).not.toHaveBeenCalled();
      });
    });

    describe('if main button (left click) was pressed', () => {
      it('should do nothing if user has placed 2 points on the canvas', () => {
        const event = new MouseEvent('test', { button: 0 });
        ActiveCanvas.manualAlignStep = ManualAlignStep.step1;
        jest.spyOn(fabric, 'loadSVGFromURL');
        const getObjectsSpy = (ActiveCanvas.canvas.getObjects = jest.fn());
        getObjectsSpy.mockReturnValue(<any>[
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
        jest.spyOn(fabric, 'loadSVGFromURL');
        const getObjectsSpy = (ActiveCanvas.canvas.getObjects = jest.fn());

        tool.onMouseUp({ e: event });

        expect(getObjectsSpy).not.toHaveBeenCalled();
        expect(fabric.loadSVGFromURL).not.toHaveBeenCalled();
      });

      it('should load Gps SVG Icon if user has placed less than 2 points on the canvas', () => {
        const event = new MouseEvent('test', { button: 0 });
        ActiveCanvas.manualAlignStep = ManualAlignStep.step1;
        const pointGroup = <any>[{ id: '3', name: '', top: 12, left: 15.56 }];

        const point = <any>{
          id: '3',
          name: '',
          scaleToWidth() {},
          scaleToHeight() {},
        };

        jest.spyOn(objectFactory, 'buildPathGroup').mockReturnValue(point);
        const pointerCoords = { x: 45, y: 23 };
        ActiveCanvas.canvas.getPointer = jest.fn().mockReturnValue(pointerCoords);

        jest.spyOn(fabric, 'loadSVGFromURL').mockImplementation((url, callback) => {
          callback(pointGroup, {});
        });

        const getObjectsSpy = (ActiveCanvas.canvas.getObjects = jest.fn());
        getObjectsSpy.mockReturnValue(<any>[
          { id: '1', name: ManualAlignStep.step1 },
          { id: '2', name: 'not step 1' },
        ]);

        const expectedResult = <any>[
          expect.objectContaining({ id: '1', name: ManualAlignStep.step1 }),
          expect.objectContaining({ id: '3', name: ManualAlignStep.step1 }),
        ];

        tool.onMouseUp({ e: event });

        expect(annotationSaveProcessor.serializeAllObjects).toHaveBeenCalledWith(expectedResult);
        expect(sharedGraphicalTakeoffFacade.setCurrentRunAnnotationGroup).toHaveBeenCalledWith(expectedResult);

        expect(getObjectsSpy).toHaveBeenCalled();
        expect(fabric.loadSVGFromURL).toHaveBeenCalled();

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
      jest.spyOn(tool, 'cancelRun');

      tool.endRun();

      expect(tool.cancelRun).toHaveBeenCalledWith({ isExternal: false });
    });
  });

  describe('undoInRun', () => {
    it('should remove the last added point in the current manual align step from the canvas', () => {
      ActiveCanvas.manualAlignStep = ManualAlignStep.step1;
      const getObjectsSpy = (ActiveCanvas.canvas.getObjects = jest.fn());
      getObjectsSpy.mockReturnValue(<any>[
        { id: '1', name: ManualAlignStep.step1 },
        { id: '2', name: ManualAlignStep.step1 },
        { id: '3', name: ManualAlignStep.step2 },
      ]);
      ActiveCanvas.canvas.requestRenderAll = jest.fn().mockClear();
      ActiveCanvas.canvas.remove = jest.fn().mockClear();

      tool.undoInRun();

      expect(annotationSaveProcessor.serializeAllObjects).toHaveBeenCalledWith([
        { id: '1', name: ManualAlignStep.step1 },
      ]);
      expect(sharedGraphicalTakeoffFacade.setCurrentRunAnnotationGroup).toHaveBeenCalledWith([
        { id: '1', name: ManualAlignStep.step1 },
      ]);

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(<any>{ id: '2', name: ManualAlignStep.step1 });
      expect(ObjectUtils.destroy).toHaveBeenCalled();
    });

    it('should not remove the last added point if there are no points added in the current step', () => {
      ActiveCanvas.manualAlignStep = ManualAlignStep.step1;
      const getObjectsSpy = (ActiveCanvas.canvas.getObjects = jest.fn());
      getObjectsSpy.mockReturnValue(<any>[
        { id: '1', name: ManualAlignStep.step2 },
        { id: '2', name: ManualAlignStep.step2 },
      ]);
      ActiveCanvas.canvas.requestRenderAll = jest.fn().mockClear();
      jest.spyOn(ActiveCanvas.canvas, 'remove').mockClear();
      jest.spyOn(ObjectUtils, 'destroy').mockClear();

      tool.undoInRun();

      expect(annotationSaveProcessor.serializeAllObjects).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setCurrentRunAnnotationGroup).not.toHaveBeenCalled();

      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.remove).not.toHaveBeenCalled();
      expect(ObjectUtils.destroy).not.toHaveBeenCalled();
    });
  });

  describe('cancelRun', () => {
    let event: MouseEvent;
    beforeEach(() => {
      const point = <any>{
        id: '3',
        name: '',
        scaleToWidth() {},
        scaleToHeight() {},
      };
      jest.spyOn(objectFactory, 'buildPathGroup').mockReturnValue(point);
      event = new MouseEvent('test');
      ActiveCanvas.manualAlignStep = ManualAlignStep.step1;
      jest.spyOn(fabric, 'loadSVGFromURL');
      const getObjectsSpy = jest.spyOn(ActiveCanvas.canvas, 'getObjects');
      getObjectsSpy.mockReturnValue(<any>[
        { id: '1', name: ManualAlignStep.step1 },
        { id: '2', name: 'not step 1' },
      ]);
    });

    [true, false].forEach((external) => {
      it(`should reset tool state for external = ${external}`, () => {
        tool.onMouseUp({ e: event });

        jest.spyOn(ActiveCanvas.canvas, 'requestRenderAll').mockClear();

        const result = tool.cancelRun({ isExternal: external });

        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);
        expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalledTimes(1);
        expect(result).toEqual({
          isExternal: external,
          groupId: '',
        });
      });
    });
  });
});
