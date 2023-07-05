import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ManualAlignStep } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/estimating/annotations/util';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import { MODES } from '../config/constants';
import CallbackInvoker from '../core/callback-invoker';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import PointGroupDrawingCompareTool from './point-group-drawing-compare';

describe('PointGroupDrawingCompareTool', () => {
  let pointGroupDrawingCompareTool: PointGroupDrawingCompareTool;

  let utilities: Utilities;

  beforeEach(() => {
    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    pointGroupDrawingCompareTool = new PointGroupDrawingCompareTool(utilities);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    pointGroupDrawingCompareTool.initialize(ActiveCanvas.canvas);

    ActiveTool.setDefaultTool();
    ActiveMode.mode.name = MODES.select;
    ActiveMode.isPanning = false;
    ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.pointGroupDrawingCompare;

    CallbackInvoker.invoke = () => {};
    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeCancelRunCallback');
    spyOn(ObjectUtils, 'destroy');
  });

  afterEach(() => {
    ActiveTool.setDefaultTool();
    ActiveRun.run = [];
  });

  describe('isActive', () => {
    it('should only return true if active tool is compare point group and is not panning', () => {
      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.pointGroupDrawingCompare;
      ActiveMode.mode.name = MODES.select;
      ActiveMode.isPanning = false;
      expect(pointGroupDrawingCompareTool.isActive()).toBe(true);

      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.pointGroupDrawingCompare;
      ActiveMode.mode.name = MODES.select;
      ActiveMode.isPanning = true;
      expect(pointGroupDrawingCompareTool.isActive()).toBe(false);

      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.pointGroupDrawingCompare;
      ActiveMode.mode.name = MODES.pan;
      ActiveMode.isPanning = false;
      expect(pointGroupDrawingCompareTool.isActive()).toBe(false);

      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.pointGroup;
      ActiveMode.mode.name = MODES.select;
      ActiveMode.isPanning = false;
      expect(pointGroupDrawingCompareTool.isActive()).toBe(false);
    });
  });

  describe('onMouseUp', () => {
    describe('if secondary button (right click) was pressed', () => {
      it('should do nothing', () => {
        const event = new MouseEvent('test', { button: 2 });
        ActiveTool.tool.drawingCompare = false;
        spyOn(fabric, 'loadSVGFromURL');
        pointGroupDrawingCompareTool.onMouseUp({ e: event });
        expect(fabric.loadSVGFromURL).not.toHaveBeenCalled();
      });
    });

    describe('if main button (left click) was pressed', () => {
      it('should do nothing if user has placed 2 points on the canvas', () => {
        const event = new MouseEvent('test', { button: 0 });
        ActiveCanvas.manualAlignStep = ManualAlignStep.step1;
        ActiveTool.tool.drawingCompare = true;
        spyOn(fabric, 'loadSVGFromURL');
        const getObjectsSpy = ActiveCanvas.canvas.getObjects as jasmine.Spy;
        getObjectsSpy.and.returnValue(<any>[
          { id: '1', name: ManualAlignStep.step1 },
          { id: '2', name: ManualAlignStep.step1 },
        ]);

        pointGroupDrawingCompareTool.onMouseUp({ e: event });

        expect(getObjectsSpy).toHaveBeenCalled();
        expect(fabric.loadSVGFromURL).not.toHaveBeenCalled();
      });

      it('should do nothing if manual align step is null', () => {
        const event = new MouseEvent('test', { button: 0 });
        ActiveCanvas.manualAlignStep = null;
        ActiveTool.tool.drawingCompare = true;
        spyOn(fabric, 'loadSVGFromURL');
        const getObjectsSpy = ActiveCanvas.canvas.getObjects as jasmine.Spy;

        pointGroupDrawingCompareTool.onMouseUp({ e: event });

        expect(getObjectsSpy).not.toHaveBeenCalled();
        expect(fabric.loadSVGFromURL).not.toHaveBeenCalled();
      });

      it('should load Gps SVG Icon if user has placed less than 2 points on the canvas', () => {
        const event = new MouseEvent('test', { button: 0 });
        ActiveCanvas.manualAlignStep = ManualAlignStep.step1;
        ActiveTool.tool.drawingCompare = true;
        ActiveRun.run = null;
        const pointGroup = <any>[{ id: '3', name: '', top: 12, left: 15.56 }];

        const point = <any>{
          id: '3',
          name: '',
          scaleToWidth() {},
          scaleToHeight() {},
        };

        spyOn(ObjectFactory, 'buildPathGroup').and.returnValue(point);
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

        pointGroupDrawingCompareTool.onMouseUp({ e: event });

        expect(CallbackInvoker.invoke).toHaveBeenCalledWith({
          name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
          type: 'notify',
          data: { manualAlignStep: ManualAlignStep.step1, currentRun: expectedResult },
        });
        expect(getObjectsSpy).toHaveBeenCalled();
        expect(fabric.loadSVGFromURL).toHaveBeenCalled();
        expect(ActiveRun.run).toEqual(expectedResult);
        expect(ObjectFactory.buildPathGroup).toHaveBeenCalledWith(
          {
            groupId: '',
            groupType: AnnotationsConstants.GROUP_TYPE.pointGroupDrawingCompare,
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
      spyOn(pointGroupDrawingCompareTool, 'cancelRun');

      pointGroupDrawingCompareTool.endRun();

      expect(pointGroupDrawingCompareTool.cancelRun).toHaveBeenCalledWith({ isExternal: false });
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

      pointGroupDrawingCompareTool.undoInRun();

      expect(CallbackInvoker.invoke).toHaveBeenCalledWith({
        name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
        type: 'notify',
        data: { manualAlignStep: ManualAlignStep.step1, currentRun: [{ id: '1', name: ManualAlignStep.step1 }] },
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

      pointGroupDrawingCompareTool.undoInRun();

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
      ActiveTool.tool.drawingCompare = true;
      spyOn(fabric, 'loadSVGFromURL');
      const getObjectsSpy = ActiveCanvas.canvas.getObjects as jasmine.Spy;
      getObjectsSpy.and.returnValue(<any>[
        { id: '1', name: ManualAlignStep.step1 },
        { id: '2', name: 'not step 1' },
      ]);
    });

    [true, false].forEach((external) => {
      it('should invoke cancelRunCallBack', () => {
        pointGroupDrawingCompareTool.onMouseUp({ e: event });

        (ActiveCanvas.canvas.requestRenderAll as jasmine.Spy).calls.reset();

        const result = pointGroupDrawingCompareTool.cancelRun({ isExternal: external });

        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);
        expect(utilities.resetActiveTool).toHaveBeenCalledTimes(1);
        expect(result).toEqual({
          isExternal: external,
          groupId: '',
        });
      });
    });
  });
});
