import { AnnotationObjectStyler } from '@hcworkspace/shared/annotations/util';
import { PatternSearchArea } from '@hcworkspace/shared/autocount/model';
import { fabric } from 'fabric';
import { AnnotationCanvas } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Calculate from '../core/calculate';
import CallbackHandler from '../core/callback-handler';
import Utilities from '../core/utilities';
import PatternSearchTool from './pattern-search';

describe('PatternSearchTool', () => {
  let annotationObjectStyler: AnnotationObjectStyler;
  let patternSearchTool: PatternSearchTool;
  let utilities: Utilities;

  let canvas: AnnotationCanvas;
  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    canvas = FabricCanvasMock.getCanvas();

    annotationObjectStyler = MockService(AnnotationObjectStyler);
    spyOnAllFunctions(annotationObjectStyler);

    spyOn(CallbackHandler, 'invokePatternSearchArea');

    spyOn(Calculate, 'setRectangleDimensions');

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);
    spyOn(Utilities, 'resetActiveTool');

    patternSearchTool = new PatternSearchTool(annotationObjectStyler, utilities);
    patternSearchTool.initialize(canvas);
  });

  describe('onMouseUp', () => {
    it('should calculate pattern area', () => {
      // ARRANGE
      const backgroundImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
      } as fabric.Image;
      ActiveCanvas.canvas.backgroundImage = backgroundImage;
      //create containsPoint with real values to ensure that it works even
      //with those high precisions
      const object: any = {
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

      // ACT
      patternSearchTool.onMouseUp({
        button: 1,
        e: {
          offsetX: 0,
          offsetY: 0,
        },
      });

      //use real values to ensure that it works even with those high precisions
      // ASSERT
      const expectedArea: PatternSearchArea = {
        canvasWidth: 28.249553259265213,
        canvasHeight: 52.58332685882988,
        canvasX: -1285.5882953355988,
        canvasY: -1044.2815499742492,
        patternWidth: 44.139926967601895,
        patternHeight: 82.16144821692168,
        patternX: 906.8932885381269,
        patternY: 3998.8774218347644,
      };
      expect(CallbackHandler.invokePatternSearchArea).toHaveBeenCalled();
      const actualArea: PatternSearchArea = (CallbackHandler.invokePatternSearchArea as jasmine.Spy).calls.mostRecent()
        .args[0];
      expect(actualArea.canvasWidth).toBeCloseTo(expectedArea.canvasWidth);
      expect(actualArea.canvasHeight).toBeCloseTo(expectedArea.canvasHeight);
      expect(actualArea.canvasX).toBeCloseTo(expectedArea.canvasX);
      expect(actualArea.canvasY).toBeCloseTo(expectedArea.canvasY);
      expect(actualArea.patternWidth).toBeCloseTo(expectedArea.patternWidth);
      expect(actualArea.patternHeight).toBeCloseTo(expectedArea.patternHeight);
      expect(actualArea.patternX).toBeCloseTo(expectedArea.patternX);
      expect(actualArea.patternY).toBeCloseTo(expectedArea.patternY);
    });
  });
});
