import { PatternSearchArea } from '@hcworkspace/shared-estimating-autocount-model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { fabric } from 'fabric';
import { AnnotationCanvas } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveTool from '../+state/active-tool';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Calculate from '../core/calculate';
import CallbackHandler from '../core/callback-handler';
import Utilities from '../core/utilities';
import PatternSearchTool from './pattern-search';

describe('PatternSearchTool', () => {
  let patternSearchTool: PatternSearchTool;
  let utilities: Utilities;
  let toastService: ToastService;
  let translocoService: TranslocoService;

  let canvas: AnnotationCanvas;

  beforeEach(() => {
    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();
    canvas = FabricCanvasMock.getCanvas();

    spyOn(CallbackHandler, 'invokePatternSearchArea');

    spyOn(Calculate, 'setRectangleDimensions');
    spyOn(Calculate, 'getPatternCoordsFromCanvasCoords');
    spyOn(Calculate, 'is90DegreesRotation');

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);

    translocoService = MockService(TranslocoService);
    spyOn(translocoService, 'translate').and.callFake((key) => `en.${key}` as any);

    patternSearchTool = new PatternSearchTool(utilities, toastService, translocoService);
    patternSearchTool.initialize(canvas);
  });

  describe('onMouseUp', () => {
    let object;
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
      //create containsPoint with real values to ensure that it works even
      //with those high precisions
      object = {
        containsPoint: () => true,
        width: 28.249553259265213,
        height: 52.58332685882988,
        left: -1285.5882953355988,
        top: -1044.2815499742492,
      };
      spyOn(canvas, 'forEachObject').and.callFake((callback) => {
        callback(object, 0, []);
        return canvas;
      });
    });

    it('should calculate pattern area', () => {
      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      (Calculate.getPatternCoordsFromCanvasCoords as jasmine.Spy).and.returnValue(coord);
      patternSearchTool.onMouseUp({
        button: 1,
        e: {
          offsetX: 0,
          offsetY: 0,
        },
      });

      //use real values to ensure that it works even with those high precisions
      const expectedArea: PatternSearchArea = {
        patternWidth: 44.139926967601895,
        patternHeight: 82.16144821692168,
        patternX: 906.8932885381269,
        patternY: 3998.8774218347644,
      };
      expect(CallbackHandler.invokePatternSearchArea).toHaveBeenCalled();
      const actualArea: PatternSearchArea = (CallbackHandler.invokePatternSearchArea as jasmine.Spy).calls.mostRecent()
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
      patternSearchTool.onMouseUp({
        button: 1,
        e: {
          offsetX: 0,
          offsetY: 0,
        },
      });

      //use real values to ensure that it works even with those high precisions
      const expectedArea: PatternSearchArea = {
        patternHeight: 44.139926967601895,
        patternWidth: 82.16144821692168,
        patternX: 906.8932885381269,
        patternY: 3998.8774218347644,
      };
      expect(CallbackHandler.invokePatternSearchArea).toHaveBeenCalled();
      const actualArea: PatternSearchArea = (CallbackHandler.invokePatternSearchArea as jasmine.Spy).calls.mostRecent()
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

      patternSearchTool.onMouseUp({
        button: 1,
        e: {
          offsetX: 0,
          offsetY: 0,
        },
      });

      expect(CallbackHandler.invokePatternSearchArea).toHaveBeenCalled();
      const actualArea: PatternSearchArea = (CallbackHandler.invokePatternSearchArea as jasmine.Spy).calls.mostRecent()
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

      patternSearchTool.onMouseUp({
        button: 1,
        e: {
          offsetX: 0,
          offsetY: 0,
        },
      });

      expect(CallbackHandler.invokePatternSearchArea).not.toHaveBeenCalled();
      expect(toastService.warning).toHaveBeenCalledWith('en.autoCount.toast.secondarySearchAreaOutside');
      expect(canvas.clear).toHaveBeenCalled();
    });

    [NaN, 0].forEach((value) =>
      it('should not invokePatternSearchArea for invalid coordinates', () => {
        const coord = { x: value, y: value };
        (Calculate.getPatternCoordsFromCanvasCoords as jasmine.Spy).and.returnValue(coord);
        object = {
          containsPoint: () => true,
          width: value,
          height: value,
          left: value,
          top: value,
        };

        patternSearchTool.onMouseUp({
          button: 1,
          e: {
            offsetX: 0,
            offsetY: 0,
          },
        });

        expect(CallbackHandler.invokePatternSearchArea).not.toHaveBeenCalled();
      })
    );

    [NaN, 0].forEach((value) =>
      it('should clear canvas for invalid coordinates', () => {
        const coord = { x: value, y: value };
        (Calculate.getPatternCoordsFromCanvasCoords as jasmine.Spy).and.returnValue(coord);
        object = {
          containsPoint: () => true,
          width: value,
          height: value,
          left: value,
          top: value,
        };

        patternSearchTool.onMouseUp({
          button: 1,
          e: {
            offsetX: 0,
            offsetY: 0,
          },
        });

        expect(canvas.clear).toHaveBeenCalled();
      })
    );

    [NaN, 0].forEach((value) =>
      it('should not reset tool canvas for invalid coordinates', () => {
        const coord = { x: value, y: value };
        (Calculate.getPatternCoordsFromCanvasCoords as jasmine.Spy).and.returnValue(coord);
        object = {
          containsPoint: () => true,
          width: value,
          height: value,
          left: value,
          top: value,
        };
        const spyResetToolState = spyOn<any>(patternSearchTool, 'resetToolState');

        patternSearchTool.onMouseUp({
          button: 1,
          e: {
            offsetX: 0,
            offsetY: 0,
          },
        });

        expect(spyResetToolState).not.toHaveBeenCalled();
      })
    );
  });
});
