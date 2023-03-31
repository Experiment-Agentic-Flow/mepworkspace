import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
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
import { CanvasBackgroundManager } from '../core/canvas-background.manager';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { PatternUtils } from '../core/utilities.pattern';
import WorkspaceUtil from '../core/utilities.workspace';
import PatternSearchTool from './pattern-search';

describe('PatternSearchTool', () => {
  let patternSearchTool: PatternSearchTool;

  let toastService: ToastService;
  let translocoService: TranslocoService;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;
  let patternUtils: PatternUtils;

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
    spyOn(Calculate, 'isPointInPolygon');

    spyOn(CanvasBackgroundManager, 'getDpi').and.returnValue(96);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil);
    spyOnAllFunctions(workspaceUtil);

    patternUtils = MockService(PatternUtils);
    spyOnAllFunctions(patternUtils);

    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);

    translocoService = MockService(TranslocoService);
    spyOn(translocoService, 'translate').and.callFake((key) => `en.${key}` as any);

    rectangle = AnnotationsHelper.generateAnnotationObject({
      aCoords: {
        tl: { x: 1051.25, y: -6.589999999999922 },
        bl: { x: 1051.25, y: 13.110000000000078 },
        br: { x: 1066.15, y: 13.110000000000078 },
        tr: { x: 1066.15, y: -6.589999999999922 },
      },
      type: 'rect',
      groupType: AnnotationsConstants.GROUP_TYPE.rectangle,
      width: 28.249553259265213,
      height: 52.58332685882988,
      left: 20,
      top: 20,
    }) as any;

    spyOn(ObjectFactory, 'buildRectangle').and.returnValue(rectangle);

    ActiveMode.mode.name = MODES.select;
    ActiveMode.isPanning = false;

    patternSearchTool = new PatternSearchTool(patternUtils, toastService, translocoService, utilities, workspaceUtil);
    patternSearchTool.initialize(canvas);
  });

  describe('cancelRun', () => {
    it('should call Utilities.resetActiveTool', () => {
      spyOn(Utilities, 'resetActiveTool');
      patternSearchTool.cancelRun({ isExternal: false });

      expect(Utilities.resetActiveTool).toHaveBeenCalled();
    });
  });

  describe('onMouseUp', () => {
    beforeEach(() => {
      ActiveTool.tool.secondarySearchArea = undefined;

      const backgroundImage = {
        calcACoords: jasmine.createSpy('backgroundImage.calcACoords').and.returnValue({
          bl: { x: -411.5, y: 868.5 },
          br: { x: 711.5, y: 868.5 },
          tl: { x: -411.5, y: -718.5 },
          tr: { x: 711.5, y: -718.5 },
        }) as any,

        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        angle: 90,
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

    it('should include secondary area in callback pattern area for 90 degrees rotation', () => {
      const canvasObjects = [
        {
          id: 'someObjectId',
          groupType: 'secondarySearchAreaRectangle',
          aCoords: {
            bl: { x: -225.33999999999997, y: -348.37999999999994 },
            br: { x: -150.29999999999998, y: -348.37999999999994 },
            tl: { x: -225.34, y: -390.7799999999999 },
            tr: { x: -150.3, y: -390.7799999999999 },
          },
        },
      ];
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(canvasObjects);
      (workspaceUtil.getWorkspaceForAnnotation as jasmine.Spy).and.returnValue(undefined);
      const workspacePoints = [
        { x: -224.04, y: -349.67999999999995 },
        { x: -151.6, y: -349.67999999999995 },
        { x: -224.04, y: -389.4799999999999 },
        { x: -151.6, y: -389.4799999999999 },
      ];
      (patternUtils.buildSubRegionPoints as jasmine.Spy).and.returnValue(workspacePoints);
      const secondarySearchArea = {
        centerX: 906.89,
        centerY: 4027.37,
        height: 149.16,
        searchId: 'sid',
        width: 54.14,
        orientation: 90,
      };

      (patternUtils.createSecondarySearchAreaRectangle as jasmine.Spy).and.returnValue(secondarySearchArea);
      (Calculate.isPointInPolygon as jasmine.Spy).and.returnValue(true);

      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      (Calculate.getPatternCoordsFromCanvasCoords as jasmine.Spy).and.returnValue(coord);
      const spyResetToolState = spyOn<any>(patternSearchTool, 'resetToolState');
      ActiveTool.tool.secondarySearchArea = secondarySearchArea;

      patternSearchTool.onMouseUp({ button: 1 });

      expect(CallbackInvoker.invokePatternSearchArea).toHaveBeenCalled();
      const actualArea: PatternSearchArea = (CallbackInvoker.invokePatternSearchArea as jasmine.Spy).calls.mostRecent()
        .args[0];
      expect(actualArea.secondarySearchArea).toEqual(secondarySearchArea);
      expect(spyResetToolState).toHaveBeenCalled();
    });

    it('should include secondary area in callback pattern area for 45 degrees rotation', () => {
      const canvasObjects = [
        {
          id: 'someObjectId',
          groupType: 'secondarySearchAreaRectangle',
          aCoords: {
            bl: { x: 210.8800173310355, y: -543.7386898087259 },
            br: { x: 263.94131019127406, y: -596.7999826689645 },
            tl: { x: 180.8986898087259, y: -573.7200173310355 },
            tr: { x: 233.95998266896441, y: -626.7813101912741 },
          },
        },
      ];
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(canvasObjects);
      (workspaceUtil.getWorkspaceForAnnotation as jasmine.Spy).and.returnValue(undefined);
      const workspacePoints = [
        { x: 210.8800173310355, y: -545.577167439811 },
        { x: 262.102832560189, y: -596.7999826689645 },
        { x: 182.73716743981092, y: -573.7200173310355 },
        { x: 233.95998266896441, y: -624.942832560189 },
      ];
      (patternUtils.buildSubRegionPoints as jasmine.Spy).and.returnValue(workspacePoints);
      const secondarySearchArea = {
        centerX: 990.5,
        centerY: 2271.5,
        height: 60,
        orientation: 45,
        searchId: 'sid',
        width: 111,
      };

      (patternUtils.createSecondarySearchAreaRectangle as jasmine.Spy).and.returnValue(secondarySearchArea);
      (Calculate.isPointInPolygon as jasmine.Spy).and.returnValue(true);

      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      (Calculate.getPatternCoordsFromCanvasCoords as jasmine.Spy).and.returnValue(coord);
      const spyResetToolState = spyOn<any>(patternSearchTool, 'resetToolState');
      ActiveTool.tool.secondarySearchArea = secondarySearchArea;

      patternSearchTool.onMouseUp({ button: 1 });

      expect(CallbackInvoker.invokePatternSearchArea).toHaveBeenCalled();
      const actualArea: PatternSearchArea = (CallbackInvoker.invokePatternSearchArea as jasmine.Spy).calls.mostRecent()
        .args[0];
      expect(actualArea.secondarySearchArea).toEqual(secondarySearchArea);
      expect(spyResetToolState).toHaveBeenCalled();
    });

    it('should include secondary area in callback pattern area for 30 degrees rotation', () => {
      const canvasObjects = [
        {
          id: 'someObjectId',
          groupType: 'secondarySearchAreaRectangle',
          aCoords: {
            bl: { x: 317.45, y: -113.51000000000002 },
            br: { x: 326.55, y: -113.51000000000002 },
            tl: { x: 317.45, y: -128.41000000000003 },
            tr: { x: 326.55, y: -128.41000000000003 },
          },
        },
      ];
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(canvasObjects);
      (workspaceUtil.getWorkspaceForAnnotation as jasmine.Spy).and.returnValue(undefined);
      const workspacePoints = [
        { x: 304.29247059158587, y: -76.31174892292583 },
        { x: 370.3875294084142, y: -114.47174892292585 },
        { x: 281.81247059158585, y: -115.24825107707417 },
        { x: 347.9075294084142, y: -153.4082510770742 },
      ];
      (patternUtils.buildSubRegionPoints as jasmine.Spy).and.returnValue(workspacePoints);
      const secondarySearchArea = {
        centerX: 1152.5,
        centerY: 1536.5,
        height: 64,
        orientation: 30,
        searchId: 'sid',
        width: 113,
      };

      (patternUtils.createSecondarySearchAreaRectangle as jasmine.Spy).and.returnValue(secondarySearchArea);
      (Calculate.isPointInPolygon as jasmine.Spy).and.returnValue(true);

      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      (Calculate.getPatternCoordsFromCanvasCoords as jasmine.Spy).and.returnValue(coord);
      const spyResetToolState = spyOn<any>(patternSearchTool, 'resetToolState');
      ActiveTool.tool.secondarySearchArea = secondarySearchArea;

      patternSearchTool.onMouseUp({ button: 1 });

      expect(CallbackInvoker.invokePatternSearchArea).toHaveBeenCalled();
      const actualArea: PatternSearchArea = (CallbackInvoker.invokePatternSearchArea as jasmine.Spy).calls.mostRecent()
        .args[0];
      expect(actualArea.secondarySearchArea).toEqual(secondarySearchArea);
      expect(spyResetToolState).toHaveBeenCalled();
    });

    it('should inform user when pattern search area is outside of primary search area', () => {
      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      (Calculate.getPatternCoordsFromCanvasCoords as jasmine.Spy).and.returnValue(coord);

      const canvasObjects = [
        {
          id: 'someObjectId',
          groupType: 'secondarySearchAreaRectangle',
          aCoords: {
            tl: { x: 1206.4, y: -1010.2000000000002 },
            bl: { x: 1180.6399999999999, y: -1010.2000000000002 },
            br: { x: 1180.6399999999999, y: -957.5600000000001 },
            tr: { x: 1206.4, y: -957.5600000000001 },
          },
        },
      ];
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(canvasObjects);
      const backgroundImage = {
        calcACoords: jasmine.createSpy('backgroundImage.calcACoords').and.returnValue({
          bl: { x: -411.5, y: 868.5 },
          br: { x: 711.5, y: 868.5 },
          tl: { x: -411.5, y: -718.5 },
          tr: { x: 711.5, y: -718.5 },
        }) as any,
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        angle: 90,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const secondarySearchArea = {
        centerX: 1,
        centerY: 2,
        height: 3,
        searchId: 'sid',
        width: 4,
        orientation: 90,
      };
      (patternUtils.createSecondarySearchAreaRectangle as jasmine.Spy).and.returnValue(secondarySearchArea);
      (Calculate.isPointInPolygon as jasmine.Spy).and.returnValue(false);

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
      (patternUtils.buildSubRegionPoints as jasmine.Spy).and.returnValue(workspacePoints);

      (Calculate.getPatternCoordsFromCanvasCoords as jasmine.Spy).and.callFake((x: number, y: number) => {
        return { x, y };
      });

      patternSearchTool.onMouseUp({ button: 1 });

      expect(CallbackInvoker.invokePatternSearchArea).toHaveBeenCalled();
      const actualArea: PatternSearchArea = (CallbackInvoker.invokePatternSearchArea as jasmine.Spy).calls.mostRecent()
        .args[0];
      expect(actualArea.points).toEqual(workspacePoints);

      expect(workspaceUtil.getWorkspaceForAnnotation).toHaveBeenCalledWith(rectangle);
      expect(patternUtils.buildSubRegionPoints).toHaveBeenCalledWith(workspace);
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
