import Config from '../config/config';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import Calculate from './calculate';
import { PatternUtils } from './utilities.pattern';
import { COMMAND } from '@hcworkspace/shared/canvas-framework/model';
import AnnotationsHelper from '../../../test/annotations/annotations-helper.spec';
import ActiveCanvas from '../+state/active-canvas';
import { ObjectFactory } from './object-factory';
import Utilities from './utilities';
import { CanvasManager } from '../canvas-manager';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import { AnnotationCanvas } from 'fabric/fabric-impl';

describe('PatternUtils', () => {
  let patternUtils: PatternUtils;
  let utilities: Utilities;

  let canvasManager: CanvasManager;
  let canvas: AnnotationCanvas;

  beforeEach(() => {
    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    patternUtils = TestBed.configureTestingModule({
      providers: [
        {
          provide: Utilities,
          useValue: utilities,
        },
        { provide: CanvasManager, useValue: canvasManager },
      ],
    }).inject(PatternUtils);
  });

  describe('createSecondarySearchAreaRectangle()', () => {
    let command;
    let options;
    beforeEach(() => {
      command = {
        tool: {
          name: 'autocount',
          secondarySearchArea: {
            searchId: 'searchId',
            centerX: 1,
            centerY: 2,
            height: 3,
            width: 4,
            orientation: 0,
          },
        },
        command: COMMAND.drawAnnotation,
      };
      options = {
        groupId: 'searchId',
        groupType: AnnotationsConstants.GROUP_TYPE.secondarySearchAreaRectangle,
        stroke: '#ffa500',
        vertexStroke: '#ffa500',
        angle: 360,
      };

      const backgroundImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        angle: 90,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
      ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
      ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();
      canvas = FabricCanvasMock.getCanvas();
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;
    });

    it('should return rectangle for secondary search match to draw on canvas for 30 degrees rotation', () => {
      let rectangle = AnnotationsHelper.generateAnnotationObject(options) as any;
      rectangle.height = 95;
      rectangle.width = 120;
      rectangle.strokeWidth = 5;
      rectangle.aCoords = {
        tl: { x: 1, y: 1 },
        tr: { x: 2, y: 1 },
        bl: { x: 1, y: 2 },
        br: { x: 2, y: 2 },
      };

      spyOn(ObjectFactory, 'buildRectangle').and.callFake((options: any) => {
        return { ...rectangle, ...options };
      });
      const coords = { x: 10, y: 20 };
      const getCanvasSpy = spyOn(Calculate, 'getCanvasCoordsFromPatternCoords').and.returnValue(coords);
      spyOn(Calculate, 'is90DegreesRotation').and.returnValue(true);

      const result = patternUtils.createSecondarySearchAreaRectangle({
        ...command.tool.secondarySearchArea,
        orientation: 30,
      });
      const buildRectangleOptions = (ObjectFactory.buildRectangle as jasmine.Spy).calls.mostRecent().args[0];

      expect(buildRectangleOptions.angle).toBe(330);
      expect(result.angle).toEqual(330);
      expect(getCanvasSpy).toHaveBeenCalled();
    });

    it('should return rectangle for secondary search match to draw on canvas', () => {
      let rectangle = AnnotationsHelper.generateAnnotationObject(options) as any;
      rectangle.height = 95;
      rectangle.width = 120;
      rectangle.strokeWidth = 5;
      rectangle.aCoords = {
        tl: { x: 1, y: 1 },
        tr: { x: 2, y: 1 },
        bl: { x: 1, y: 2 },
        br: { x: 2, y: 2 },
      };
      spyOn(ObjectFactory, 'buildRectangle').and.returnValue({ ...rectangle });
      const coords = { x: 10, y: 20 };
      const getCanvasSpy = spyOn(Calculate, 'getCanvasCoordsFromPatternCoords').and.returnValue(coords);
      spyOn(Calculate, 'is90DegreesRotation').and.returnValue(true);

      const result = patternUtils.createSecondarySearchAreaRectangle(command.tool.secondarySearchArea);
      const buildRectangleOptions = (ObjectFactory.buildRectangle as jasmine.Spy).calls.mostRecent().args[0];

      expect(result).toEqual({
        ...rectangle,
        strokeWidth: 2,
        height: rectangle.height + 2,
        width: rectangle.width + 2,
      });
      expect(buildRectangleOptions.angle).toBe(360);
      expect(getCanvasSpy).toHaveBeenCalled();
    });

    [true, false].forEach((is90DegreesRotation) =>
      it(`should call BuildRectangle for secondary search match: is90DegreesRotation is ${is90DegreesRotation}`, () => {
        const rectangle = AnnotationsHelper.generateAnnotationObject(options) as any;
        rectangle.height = 85;
        rectangle.width = 100;
        rectangle.strokeWidth = 4;
        rectangle.angle = 0;
        rectangle.aCoords = {
          tl: { x: 1, y: 1 },
          tr: { x: 2, y: 1 },
          bl: { x: 1, y: 2 },
          br: { x: 2, y: 2 },
        };
        const spyBuildRectangle = spyOn(ObjectFactory, 'buildRectangle').and.returnValue({ ...rectangle });
        const coords = { x: 10, y: 20 };
        spyOn(Calculate, 'getCanvasCoordsFromPatternCoords').and.returnValue(coords);
        spyOn(Calculate, 'is90DegreesRotation').and.returnValue(is90DegreesRotation);

        patternUtils.createSecondarySearchAreaRectangle(command.tool.secondarySearchArea);
        let expectedWidth = is90DegreesRotation
          ? command.tool.secondarySearchArea.height
          : command.tool.secondarySearchArea.width;
        expectedWidth = expectedWidth / (Config.PNG_IMAGE_DPI / Config.DRAWING_DPI);
        let expectedHeight = is90DegreesRotation
          ? command.tool.secondarySearchArea.width
          : command.tool.secondarySearchArea.height;
        expectedHeight = expectedHeight / (Config.PNG_IMAGE_DPI / Config.DRAWING_DPI);

        expect(spyBuildRectangle).toHaveBeenCalledWith(options, coords.y, coords.x, expectedWidth, expectedHeight);
      })
    );
  });
});
