import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { fabric } from 'fabric';
import { AnnotationCanvas } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import AnnotationsHelper from '../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import { FABRIC_MOUSE_EVENT_BUTTONS, MODES } from '../config/constants';
import Calculate from '../core/calculate';
import CallbackInvoker from '../core/callback-invoker';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import WorkspaceUtil from '../core/utilities.workspace';
import PatternSearchTool from './pattern-search';

describe('PatternSearchTool', () => {
  let patternSearchTool: PatternSearchTool;

  let toastService: ToastService;
  let translocoService: TranslocoService;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;

  let canvas: AnnotationCanvas;
  let rectangle: fabric.Rect;

  beforeEach(() => {
    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();
    canvas = FabricCanvasMock.getCanvas();
    (canvas.getPointer as jasmine.Spy).and.returnValue({ x: 10, y: 20 });

    spyOn(CallbackInvoker, 'invokePatternSearchArea');

    spyOn(Calculate, 'setRectangleDimensions');
    spyOn(Calculate, 'getPatternCoordsFromCanvasCoords');
    spyOn(Calculate, 'is90DegreesRotation');

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil);
    spyOnAllFunctions(workspaceUtil);

    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);

    translocoService = MockService(TranslocoService);
    spyOn(translocoService, 'translate').and.callFake((key) => `en.${key}` as any);

    rectangle = AnnotationsHelper.generateAnnotationObject({
      type: 'rect',
      groupType: AnnotationsConstants.GROUP_TYPE.rectangle,
      width: 28.249553259265213,
      height: 52.58332685882988,
    }) as any;

    spyOn(ObjectFactory, 'buildRectangle').and.returnValue(rectangle);

    ActiveMode.mode.name = MODES.select;
    ActiveMode.isPanning = false;

    patternSearchTool = new PatternSearchTool(toastService, translocoService, utilities, workspaceUtil);
    patternSearchTool.initialize(canvas);
  });

  describe('onMouseUp', () => {
    beforeEach(() => {
      ActiveTool.tool.secondarySearchArea = undefined;

      const backgroundImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      patternSearchTool.onMouseDown({
        button: FABRIC_MOUSE_EVENT_BUTTONS.left,
      });
    });

    it('should calculate pattern area', () => {
      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      (Calculate.getPatternCoordsFromCanvasCoords as jasmine.Spy).and.returnValue(coord);
      patternSearchTool.onMouseUp({ button: 1 });

      //use real values to ensure that it works even with those high precisions
      const expectedArea: PatternSearchArea = {
        patternWidth: 44.139926967601895,
        patternHeight: 82.16144821692168,
        patternX: 906.8932885381269,
        patternY: 3998.8774218347644,
      };
      expect(CallbackInvoker.invokePatternSearchArea).toHaveBeenCalled();
      const actualArea: PatternSearchArea = (CallbackInvoker.invokePatternSearchArea as jasmine.Spy).calls.mostRecent()
        .args[0];
      expect(actualArea.patternWidth).toBeCloseTo(expectedArea.patternWidth);
      expect(actualArea.patternHeight).toBeCloseTo(expectedArea.patternHeight);
      expect(actualArea.patternX).toBeCloseTo(expectedArea.patternX);
      expect(actualArea.patternY).toBeCloseTo(expectedArea.patternY);
    });

    it('should calculate pattern area with transpose width and height for 90 degrees rotation', () => {
      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      (Calculate.getPatternCoordsFromCanvasCoords as jasmine.Spy).and.returnValue(coord);
      (Calculate.is90DegreesRotation as jasmine.Spy).and.returnValue(true);
      patternSearchTool.onMouseUp({ button: 1 });

      //use real values to ensure that it works even with those high precisions
      const expectedArea: PatternSearchArea = {
        patternHeight: 44.139926967601895,
        patternWidth: 82.16144821692168,
        patternX: 906.8932885381269,
        patternY: 3998.8774218347644,
      };
      expect(CallbackInvoker.invokePatternSearchArea).toHaveBeenCalled();
      const actualArea: PatternSearchArea = (CallbackInvoker.invokePatternSearchArea as jasmine.Spy).calls.mostRecent()
        .args[0];
      expect(actualArea.patternWidth).toBeCloseTo(expectedArea.patternWidth);
      expect(actualArea.patternHeight).toBeCloseTo(expectedArea.patternHeight);
      expect(actualArea.patternX).toBeCloseTo(expectedArea.patternX);
      expect(actualArea.patternY).toBeCloseTo(expectedArea.patternY);
    });

    it('should include secondary area in callback pattern area', () => {
      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      (Calculate.getPatternCoordsFromCanvasCoords as jasmine.Spy).and.returnValue(coord);

      const secondarySearchArea = {
        centerX: 906.89,
        centerY: 4027.37,
        height: 149.16,
        searchId: 'sid',
        width: 54.14,
      };
      ActiveTool.tool.secondarySearchArea = secondarySearchArea;

      patternSearchTool.onMouseUp({ button: 1 });

      expect(CallbackInvoker.invokePatternSearchArea).toHaveBeenCalled();
      const actualArea: PatternSearchArea = (CallbackInvoker.invokePatternSearchArea as jasmine.Spy).calls.mostRecent()
        .args[0];
      expect(actualArea.secondarySearchArea).toEqual(secondarySearchArea);
    });

    it('should inform user when pattern search area is outside of primary search area', () => {
      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      (Calculate.getPatternCoordsFromCanvasCoords as jasmine.Spy).and.returnValue(coord);

      const secondarySearchArea = {
        centerX: 1,
        centerY: 2,
        height: 3,
        searchId: 'sid',
        width: 4,
      };
      ActiveTool.tool.secondarySearchArea = secondarySearchArea;

      patternSearchTool.onMouseUp({ button: 1 });

      expect(CallbackInvoker.invokePatternSearchArea).not.toHaveBeenCalled();
      expect(toastService.warning).toHaveBeenCalledWith('en.autoCount.toast.secondarySearchAreaOutside');
      expect(canvas.clear).toHaveBeenCalled();
    });

    it('should set points in callback pattern area when pattern search area is over workspace', () => {
      const workspace = AnnotationsHelper.generateRectangleWorkspace();
      (workspaceUtil.getWorkspaceForAnnotation as jasmine.Spy).and.returnValue(workspace);

      const workspacePoints = [
        { x: 1, y: 2 },
        { x: 3, y: 4 },
        { x: 5, y: 6 },
        { x: 7, y: 8 },
      ];
      (utilities.buildSubRegionPoints as jasmine.Spy).and.returnValue(workspacePoints);

      (Calculate.getPatternCoordsFromCanvasCoords as jasmine.Spy).and.callFake((x: number, y: number) => {
        return { x, y };
      });

      patternSearchTool.onMouseUp({ button: 1 });

      expect(CallbackInvoker.invokePatternSearchArea).toHaveBeenCalled();
      const actualArea: PatternSearchArea = (CallbackInvoker.invokePatternSearchArea as jasmine.Spy).calls.mostRecent()
        .args[0];
      expect(actualArea.points).toEqual(workspacePoints);

      expect(workspaceUtil.getWorkspaceForAnnotation).toHaveBeenCalledWith(rectangle);
      expect(utilities.buildSubRegionPoints).toHaveBeenCalledWith(workspace);
      expect(Calculate.getPatternCoordsFromCanvasCoords).toHaveBeenCalledTimes(workspacePoints.length + 1);
    });

    [NaN, 0].forEach((value) =>
      it('should not invokePatternSearchArea for invalid coordinates', () => {
        const coord = { x: value, y: value };
        (Calculate.getPatternCoordsFromCanvasCoords as jasmine.Spy).and.returnValue(coord);

        patternSearchTool.onMouseUp({ button: 1 });

        expect(CallbackInvoker.invokePatternSearchArea).not.toHaveBeenCalled();
      })
    );

    [NaN, 0].forEach((value) =>
      it('should clear canvas for invalid coordinates', () => {
        const coord = { x: value, y: value };
        (Calculate.getPatternCoordsFromCanvasCoords as jasmine.Spy).and.returnValue(coord);

        patternSearchTool.onMouseUp({ button: 1 });

        expect(canvas.clear).toHaveBeenCalled();
      })
    );

    [NaN, 0].forEach((value) =>
      it('should not reset tool canvas for invalid coordinates', () => {
        const coord = { x: value, y: value };
        (Calculate.getPatternCoordsFromCanvasCoords as jasmine.Spy).and.returnValue(coord);
        const spyResetToolState = spyOn<any>(patternSearchTool, 'resetToolState');

        patternSearchTool.onMouseUp({ button: 1 });

        expect(spyResetToolState).not.toHaveBeenCalled();
      })
    );
  });
});
