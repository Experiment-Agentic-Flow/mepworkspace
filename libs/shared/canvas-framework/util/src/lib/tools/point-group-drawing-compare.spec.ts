import { ManualAlignStep } from '@hcworkspace/shared/annotations/model';
import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Constants, { MODES } from '../config/constants';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import Utilities from '../core/utilities';
import PointGroupDrawingCompareTool from './point-group-drawing-compare';

describe('PointGroupDrawingCompareTool', () => {
  let dataSerializer: DataSerializer;
  let utilities: Utilities;
  let decoration: Decoration;
  let pointGroupDrawingCompareTool: PointGroupDrawingCompareTool;

  beforeEach(() => {
    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);

    pointGroupDrawingCompareTool = new PointGroupDrawingCompareTool(dataSerializer, utilities, decoration);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    pointGroupDrawingCompareTool.initialize(ActiveCanvas.canvas);

    ActiveTool.setDefaultTool();
    ActiveMode.mode.name = MODES.select;
    ActiveMode.isPanning = false;
    ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.pointGroupDrawingCompare;

    spyOn(Utilities, 'resetActiveTool');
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

      it('should load Gps SVG Icon if user has placed less than 2 points on the canvas', () => {
        const event = new MouseEvent('test', { button: 0 });
        ActiveCanvas.manualAlignStep = ManualAlignStep.step1;
        ActiveTool.tool.drawingCompare = true;
        spyOn(fabric, 'loadSVGFromURL');
        const getObjectsSpy = ActiveCanvas.canvas.getObjects as jasmine.Spy;
        getObjectsSpy.and.returnValue(<any>[
          { id: '1', name: ManualAlignStep.step1 },
          { id: '2', name: 'not step 1' },
        ]);

        pointGroupDrawingCompareTool.onMouseUp({ e: event });

        expect(getObjectsSpy).toHaveBeenCalled();
        expect(fabric.loadSVGFromURL).toHaveBeenCalled();
      });
    });
  });

  describe('endRun', () => {
    it('should not call saveObjects if these are not set', () => {
      pointGroupDrawingCompareTool.endRun();

      expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, { isExternal: false });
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
        expect(Utilities.resetActiveTool).toHaveBeenCalledTimes(1);
        expect(result).toEqual({
          isExternal: external,
          groupId: '',
        });
      });
    });
  });
});
