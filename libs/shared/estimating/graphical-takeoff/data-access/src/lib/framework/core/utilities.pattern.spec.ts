import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  AnnotationType,
  PolygonWorkspaceAnnotation,
  RectangularWorkspaceAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { PATTERN_IMAGE_DPI } from '@hcworkspace/shared/estimating/autocount/model';
import { COMMAND, MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { ImageService } from '@hcworkspace/shared/utilities/image';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { CanvasManager } from '../canvas-manager';
import Calculate from './calculate';
import { ObjectFactory } from './object-factory';
import Utilities from './utilities';
import { PatternUtils } from './utilities.pattern';

describe('PatternUtils', () => {
  let patternUtils: PatternUtils;

  let calculate: Calculate;
  let canvasManager: CanvasManager;
  let imageService: ImageService;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;

  beforeEach(() => {
    calculate = MockService(Calculate);
    spyOnAllFunctions(calculate);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    imageService = MockService(ImageService);
    spyOnAllFunctions(imageService);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get dpi() {
        return signal(96);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    jest.spyOn(console, 'warn').mockImplementation();

    patternUtils = TestBed.configureTestingModule({
      providers: [
        { provide: Calculate, useValue: calculate },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: ImageService, useValue: imageService },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
      ],
    }).inject(PatternUtils);
  });

  afterEach(() => {
    jest.clearAllMocks();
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
        groupType: MiscFabricGroupType.secondarySearchAreaRectangle,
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

      jest.spyOn(objectFactory, 'buildRectangle').mockImplementation((options: any) => {
        return { ...rectangle, ...options };
      });
      const coords = { x: 10, y: 20 };
      const getCanvasSpy = jest.spyOn(calculate, 'getCanvasCoordsFromPatternCoords').mockReturnValue(coords);
      jest.spyOn(Calculate, 'is90DegreesRotation').mockReturnValue(true);

      const result = patternUtils.createSecondarySearchAreaRectangle({
        ...command.tool.secondarySearchArea,
        orientation: 30,
      });
      const buildRectangleOptions = jest.spyOn(objectFactory, 'buildRectangle').mock.lastCall[0];

      expect(buildRectangleOptions.angle).toBe(330);
      expect(result.angle).toEqual(330);
      expect(calculate.getCanvasCoordsFromPatternCoords).toHaveBeenCalled();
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
      jest.spyOn(objectFactory, 'buildRectangle').mockReturnValue({ ...rectangle });
      const coords = { x: 10, y: 20 };
      jest.spyOn(calculate, 'getCanvasCoordsFromPatternCoords').mockReturnValue(coords);
      jest.spyOn(Calculate, 'is90DegreesRotation').mockReturnValue(true);

      const result = patternUtils.createSecondarySearchAreaRectangle(command.tool.secondarySearchArea);
      const buildRectangleOptions = jest.spyOn(objectFactory, 'buildRectangle').mock.lastCall[0];

      expect(result).toEqual({
        ...rectangle,
        strokeWidth: 2,
        height: rectangle.height + 2,
        width: rectangle.width + 2,
      });
      expect(buildRectangleOptions.angle).toBe(360);
      expect(calculate.getCanvasCoordsFromPatternCoords).toHaveBeenCalled();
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
        const spyBuildRectangle = jest.spyOn(objectFactory, 'buildRectangle').mockReturnValue({ ...rectangle });
        const coords = { x: 10, y: 20 };
        jest.spyOn(calculate, 'getCanvasCoordsFromPatternCoords').mockReturnValue(coords);
        jest.spyOn(Calculate, 'is90DegreesRotation').mockReturnValue(is90DegreesRotation);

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
      imageService.loadImage = jest.fn().mockReturnValue({ width: 100, height: 200 } as HTMLImageElement);
      jest.spyOn(Calculate, 'getPatternCoordsFromImageCoords').mockReturnValue({ x: 100, y: 200 });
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
            type: AnnotationType.rectangularWorkspace,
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
            type: AnnotationType.polygonWorkspace,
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

      const latestCall = (Calculate.getPatternCoordsFromImageCoords as jest.Mock).mock.lastCall[2];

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
            type: AnnotationType.rectangularWorkspace,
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
            type: AnnotationType.polygonWorkspace,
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

      const latestCall = (Calculate.getPatternCoordsFromImageCoords as jest.Mock).mock.lastCall[2];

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
