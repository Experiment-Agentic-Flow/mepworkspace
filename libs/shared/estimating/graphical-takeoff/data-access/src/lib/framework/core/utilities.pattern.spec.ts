import { TestBed } from '@angular/core/testing';
import {
  PolygonWorkspaceAnnotation,
  RectangularWorkspaceAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { PATTERN_IMAGE_DPI } from '@hcworkspace/shared/estimating/autocount/model';
import { COMMAND } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ImageService } from '@hcworkspace/shared/utilities/image';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import { CanvasManager } from '../canvas-manager';
import Calculate from './calculate';
import { CanvasBackgroundManager } from './canvas-background.manager';
import { ObjectFactory } from './object-factory';
import Utilities from './utilities';
import { PatternUtils } from './utilities.pattern';
const { GROUP_TYPE } = AnnotationsConstants;

describe('PatternUtils', () => {
  let patternUtils: PatternUtils;
  let utilities: Utilities;
  let canvasManager: CanvasManager;
  let imageService: ImageService;

  beforeEach(() => {
    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    imageService = MockService(ImageService);
    spyOnAllFunctions(imageService);

    patternUtils = TestBed.configureTestingModule({
      providers: [
        {
          provide: Utilities,
          useValue: utilities,
        },
        { provide: CanvasManager, useValue: canvasManager },
        {
          provide: ImageService,
          useValue: imageService,
        },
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
        groupType: GROUP_TYPE.secondarySearchAreaRectangle,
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
        spyOn(CanvasBackgroundManager, 'getDpi').and.returnValue(96);

        patternUtils.createSecondarySearchAreaRectangle(command.tool.secondarySearchArea);
        let expectedWidth = is90DegreesRotation
          ? command.tool.secondarySearchArea.height
          : command.tool.secondarySearchArea.width;
        expectedWidth = expectedWidth / (PATTERN_IMAGE_DPI / 96);
        let expectedHeight = is90DegreesRotation
          ? command.tool.secondarySearchArea.width
          : command.tool.secondarySearchArea.height;
        expectedHeight = expectedHeight / (PATTERN_IMAGE_DPI / 96);

        expect(spyBuildRectangle).toHaveBeenCalledWith(options, coords.y, coords.x, expectedWidth, expectedHeight);
      })
    );
  });

  describe('buildSubRegionPoints()', () => {
    it('should return empty array for unknown workspace type', function () {
      const result = patternUtils.buildSubRegionPoints({ type: 'notEvenAWorkspace' });
      expect(result).toEqual([]);
    });

    it('should return 4 point array with coords for rectangleWorkspace', () => {
      const rectangleWorkspace = {
        type: 'rectangleWorkspace',
        left: 200,
        top: 250,
        width: 5,
        height: 10,
      };

      const result = patternUtils.buildSubRegionPoints(rectangleWorkspace);

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(4);
      expect(result[0]).toEqual({ x: 197.5, y: 245 });
      expect(result[1]).toEqual({ x: 197.5, y: 255 });
      expect(result[2]).toEqual({ x: 202.5, y: 255 });
      expect(result[3]).toEqual({ x: 202.5, y: 245 });
    });

    it('should return point array with coords for polygonWorkspace', () => {
      const polygonWorkspace = {
        type: 'polygonWorkspace',
        points: [
          { x: 10, y: 20 },
          { x: 35, y: 45 },
          { x: 80, y: 110 },
        ],
      };
      const result = patternUtils.buildSubRegionPoints(polygonWorkspace);

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(3);
      expect(result[0]).toEqual({ x: 10, y: 20 });
      expect(result[1]).toEqual({ x: 35, y: 45 });
      expect(result[2]).toEqual({ x: 80, y: 110 });
    });
  });

  describe('buildRequestTargetData()', () => {
    beforeEach(() => {
      (imageService.loadImage as jasmine.Spy).and.returnValue({ width: 100, height: 200 } as HTMLImageElement);
      spyOn(Calculate, 'getPatternCoordsFromImageCoords').and.returnValue({ x: 100, y: 200 });
    });

    it('should build request target data from search targets - svg', async () => {
      const targets = [
        {
          pngPath: 'pngPath1',
          svgPath: 'svgPath1',
          workspace: {
            id: 'workspace1',
            width: 100,
            height: 50,
            top: 10,
            left: 5,
            type: GROUP_TYPE.rectangleWorkspace,
            label: 'label1',
          } as RectangularWorkspaceAnnotation,
        },
        {
          pngPath: 'pngPath2',
          svgPath: 'svgPath2',
          workspace: {
            id: 'workspace2',
            width: 200,
            height: 100,
            top: 20,
            left: 10,
            type: GROUP_TYPE.polygonWorkspace,
            label: 'label2',
            points: [
              { x: 10, y: 5 },
              { x: 10, y: 5 },
              { x: 10, y: 5 },
            ],
          } as PolygonWorkspaceAnnotation,
        },
      ];

      const requestTargetData = await patternUtils.buildRequestTargetData(targets);

      const latestCall = (Calculate.getPatternCoordsFromImageCoords as jasmine.Spy).calls.mostRecent().args[2];

      expect(Calculate.getPatternCoordsFromImageCoords).toHaveBeenCalledTimes(7);

      expect(latestCall).toEqual({
        left: 150,
        top: 75,
        width: 100,
        height: 200,
        originX: 'center',
        originY: 'center',
        dpi: 96,
      });

      expect(requestTargetData).toEqual([
        {
          fileUrl: 'pngPath1',
          workspaceLabel: 'label1',
          subRegionPoints: [
            { x: 100, y: 200 },
            { x: 100, y: 200 },
            { x: 100, y: 200 },
            { x: 100, y: 200 },
          ],
        },
        {
          fileUrl: 'pngPath2',
          workspaceLabel: 'label2',
          subRegionPoints: [
            { x: 100, y: 200 },
            { x: 100, y: 200 },
            { x: 100, y: 200 },
          ],
        },
      ]);
    });

    it('should build request target data from search targets - png', async () => {
      const targets = [
        {
          pngPath: 'pngPath1',
          workspace: {
            id: 'workspace1',
            width: 100,
            height: 50,
            top: 10,
            left: 5,
            type: GROUP_TYPE.rectangleWorkspace,
            label: 'label1',
          } as RectangularWorkspaceAnnotation,
        },
        {
          pngPath: 'pngPath2',
          workspace: {
            id: 'workspace2',
            width: 200,
            height: 100,
            top: 20,
            left: 10,
            type: GROUP_TYPE.polygonWorkspace,
            label: 'label2',
            points: [
              { x: 10, y: 5 },
              { x: 10, y: 5 },
              { x: 10, y: 5 },
            ],
          } as PolygonWorkspaceAnnotation,
        },
      ];

      const requestTargetData = await patternUtils.buildRequestTargetData(targets);

      const latestCall = (Calculate.getPatternCoordsFromImageCoords as jasmine.Spy).calls.mostRecent().args[2];

      expect(Calculate.getPatternCoordsFromImageCoords).toHaveBeenCalledTimes(7);

      expect(latestCall).toEqual({
        left: 150,
        top: 75,
        width: 100,
        height: 200,
        originX: 'center',
        originY: 'center',
        dpi: 150,
      });

      expect(requestTargetData).toEqual([
        {
          fileUrl: 'pngPath1',
          workspaceLabel: 'label1',
          subRegionPoints: [
            { x: 100, y: 200 },
            { x: 100, y: 200 },
            { x: 100, y: 200 },
            { x: 100, y: 200 },
          ],
        },
        {
          fileUrl: 'pngPath2',
          workspaceLabel: 'label2',
          subRegionPoints: [
            { x: 100, y: 200 },
            { x: 100, y: 200 },
            { x: 100, y: 200 },
          ],
        },
      ]);
    });
  });
});
