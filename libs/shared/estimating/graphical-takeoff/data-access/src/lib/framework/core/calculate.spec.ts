import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import Config from '../config/config';
import Calculate from './calculate';
import { LocalizationUtilities } from './localization-utilities';

describe('Calculate', () => {
  let calculate: Calculate;
  let localizationUtilities: LocalizationUtilities;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    jest.spyOn(ActiveCanvas.polygonAreaText, 'set');
    jest.spyOn(ActiveCanvas.polygonLengthText, 'set');

    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
  });

  let polygon;
  beforeEach(() => {
    polygon = new fabric.Polygon([
      { x: 0, y: 0 },
      { x: 0, y: 100 },
      { x: 50, y: 50 },
    ]);

    localizationUtilities = MockService(LocalizationUtilities);
    spyOnAllFunctions(localizationUtilities);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get loadedDrawingScale() {
        return signal({
          scaleType: ScaleType.Imperial,
          drawingUoM: { abbreviation: 'ft' },
        } as Scale);
      },
      get loadedDrawingScaleMultiplier() {
        return signal(1);
      },
      get dpi() {
        return signal(96);
      },
    });

    calculate = TestBed.configureTestingModule({
      providers: [
        { provide: LocalizationUtilities, useValue: localizationUtilities },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
      ],
    }).inject(Calculate);
  });

  describe('setAndRenderPolygonArea()', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });
    describe('if drawing has scale', () => {
      it('should set area text', () => {
        Config.area = 'area';

        polygon = new fabric.Polygon([
          { x: 0, y: 0 },
          { x: 0, y: 100 },
          { x: 50, y: 50 },
        ]);
        localizationUtilities.localizeNumber = jest.fn().mockReturnValue('2500.00ft²');

        calculate.setAndRenderPolygonArea(polygon);

        expect(ActiveCanvas.polygonAreaText.set).toHaveBeenCalledWith({
          left: 50,
          top: 75,
          text: 'area: 2500.00ft²',
        });
        expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(ActiveCanvas.polygonAreaText);
      });

      it('should remove area text before adding if it is already on the canvas', () => {
        ActiveCanvas.polygonAreaText.canvas = ActiveCanvas.canvas;

        calculate.setAndRenderPolygonArea(polygon);

        expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(ActiveCanvas.polygonAreaText);
        expect(ActiveCanvas.canvas.remove).toHaveBeenCalledBefore(jest.spyOn(ActiveCanvas.canvas, 'add'));
      });
    });

    describe('if drawing does NOT have scale', () => {
      beforeEach(() => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingScale').mockReturnValue({
          scaleType: ScaleType.NoScale,
        } as Scale);
      });

      it('should not set area text', () => {
        calculate.setAndRenderPolygonArea(polygon);

        expect(ActiveCanvas.polygonAreaText.set).not.toHaveBeenCalled();
        expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
      });
    });

    it('should not set area for polygon if it is in group', () => {
      polygon.group = new fabric.Group();
      calculate.setAndRenderPolygonArea(polygon);

      expect(ActiveCanvas.polygonAreaText.set).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
    });
  });

  describe('setAndRenderPolygonPerimeter()', () => {
    describe('if drawing has scale', () => {
      it('should set area text', () => {
        Config.perimeter = 'perimeter';

        polygon = new fabric.Polygon([
          { x: 0, y: 0 },
          { x: 0, y: 100 },
          { x: 50, y: 50 },
        ]);
        localizationUtilities.localizeNumber = jest.fn().mockReturnValue('241.42ft');
        calculate.setAndRenderPolygonPerimeter(polygon);

        expect(ActiveCanvas.polygonLengthText.set).toHaveBeenCalledWith({
          left: 25,
          top: 50,
          text: 'perimeter: 241.42ft',
        });
        expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(ActiveCanvas.polygonLengthText);
      });

      it('should remove perimeter text before adding if it is already on the canvas', () => {
        ActiveCanvas.polygonLengthText.canvas = ActiveCanvas.canvas;

        calculate.setAndRenderPolygonPerimeter(polygon);

        expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(ActiveCanvas.polygonLengthText);
        expect(ActiveCanvas.canvas.remove).toHaveBeenCalledBefore(jest.spyOn(ActiveCanvas.canvas, 'add'));
      });
    });

    describe('if drawing does NOT have scale', () => {
      beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingScale').mockReturnValue({
          scaleType: ScaleType.NoScale,
        } as Scale);
      });

      it('should not set area text', () => {
        calculate.setAndRenderPolygonPerimeter(polygon);

        expect(ActiveCanvas.polygonLengthText.set).not.toHaveBeenCalled();
        expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
      });
    });

    it('should not set perimeter for polygon if it is in group', () => {
      polygon.group = new fabric.Group();
      calculate.setAndRenderPolygonPerimeter(polygon);

      expect(ActiveCanvas.polygonLengthText.set).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
    });
  });

  describe('getScaleMultiplier', () => {
    [null, undefined].forEach(function (value) {
      it(`should return default scale multiplier for scale = ${value}`, function () {
        expect(calculate.getScaleMultiplier(value)).toEqual(1);
      });
    });

    it('should return default scale multiplier for default scale', function () {
      expect(calculate.getScaleMultiplier({ scaleType: ScaleType.NoScale } as Scale)).toEqual(1);
    });

    it('should return scale multiplier for metric screenUoM scale', function () {
      const scale: Scale = {
        drawingLength: 1,
        screenLength: 1,
        drawingUoM: {
          abbreviation: 'Ft',
          id: 'id',
          isMetric: false,
          name: 'Feet',
        },
        screenUoM: {
          abbreviation: 'cm',
          id: 'test',
          isMetric: true,
          name: 'Centimeters',
        },
        id: 'id',
        name: 'test',
      };

      const result = calculate.getScaleMultiplier(scale);
      expect(result).toEqual(0.026458333333333334);
    });

    it('should return scale multiplier for metric drawingUoM scale', function () {
      const scale: Scale = {
        drawingLength: 1,
        screenLength: 5,
        drawingUoM: {
          abbreviation: 'm',
          id: 'id',
          isMetric: true,
          name: '"Meters"',
        },
        screenUoM: {
          abbreviation: 'cm',
          id: 'test',
          isMetric: true,
          name: 'Centimeters',
        },
        id: 'id',
        name: 'test',
      };

      const result = calculate.getScaleMultiplier(scale);
      expect(result).toEqual(0.005291666666666667);
    });

    it('should return scale multiplier for non metric screenUoM scale', function () {
      const scale: Scale = {
        drawingLength: 1,
        screenLength: 2,
        drawingUoM: {
          abbreviation: 'Ft',
          id: 'id',
          isMetric: false,
          name: 'Feet',
        },
        screenUoM: { abbreviation: 'In', id: 'id1', isMetric: false, name: 'Inches' },
        id: 'id',
        name: 'test',
      };

      const result = calculate.getScaleMultiplier(scale);
      expect(result).toEqual(0.005208333333333333);
    });
  });

  describe('is90DegreesRotation', () => {
    [-270, -90, 90, 270].forEach((value) => {
      it(`should return true for ${value}`, () => {
        expect(Calculate.is90DegreesRotation(value)).toEqual(true);
      });
    });

    [-360, -180, 0, 180, 360].forEach((value) => {
      it(`should return false for ${value}`, () => {
        expect(Calculate.is90DegreesRotation(value)).toEqual(false);
      });
    });
  });

  describe('getCanvasCoordsFromPatternCoords', () => {
    it('should calculate canvas top and left coordinates from pattern if origin is center and drawing is not rotated', () => {
      jest.spyOn(Calculate, 'determineTopLeft').mockReturnValue({ x: 10, y: 20 } as fabric.Point);

      const backgroundImage = {
        calcACoords: () => {
          return {};
        },
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        scaleX: 1,
        scaleY: 1,
        angle: 0,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const result = calculate.getCanvasCoordsFromPatternCoords(10, 10);

      expect(result).toEqual({ x: -1859.6, y: 1508.6 });
    });

    it('should calculate canvas top and left coordinates from pattern if origin is center and image is scaled with 3', () => {
      jest.spyOn(Calculate, 'determineTopLeft').mockReturnValue({ x: 10, y: 20 } as fabric.Point);

      const backgroundImage = {
        calcACoords: () => {
          return {};
        },
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        scaleX: 3,
        scaleY: 3,
        angle: 0,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const result = calculate.getCanvasCoordsFromPatternCoords(10, 10);

      expect(result).toEqual({ x: -5891.6, y: 4388.6 });
    });

    it('should calculate canvas top and left coordinates from pattern if origin is center and drawing is rotated with 90 degrees', () => {
      jest.spyOn(Calculate, 'determineTopLeft').mockReturnValue({ x: 50, y: 60 } as fabric.Point);

      const backgroundImage = {
        calcACoords: () => {
          return {};
        },
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        scaleX: 1,
        scaleY: 1,
        angle: 90,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const result = calculate.getCanvasCoordsFromPatternCoords(10, 10);

      // center = (img.left, img.top) = (150, 75) for originX/Y: 'center'
      // x=-1856, y=1505 rotated 90° CW around (150,75): x'=150-1430=-1280, y'=75-2006=-1931
      expect(result).toEqual({ x: -1283.6, y: -1934.6 });
    });

    it('should calculate canvas top and left coordinates from pattern if origin is not center', () => {
      jest.spyOn(Calculate, 'determineTopLeft').mockReturnValue({ x: 10, y: 20 } as fabric.Point);

      const backgroundImage = {
        calcACoords: () => {
          return {};
        },
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'left',
        originY: 'left',
        scaleX: 1,
        scaleY: 1,
        angle: 0,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const result = calculate.getCanvasCoordsFromPatternCoords(10, 10);

      expect(result.x).toBeCloseTo(156.4);
      expect(result.y).toBeCloseTo(2948.6);
    });
  });

  describe('getCanvasCoordsFromTextSearchCoords', () => {
    it('should calculate canvas coordinates from OCR coordinates if origin is center and drawing is not rotated', () => {
      jest.spyOn(Calculate, 'determineTopLeft').mockReturnValue({ x: 10, y: 20 } as fabric.Point);

      const backgroundImage = {
        calcACoords: () => {
          return {};
        },
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        scaleX: 1,
        scaleY: 1,
        angle: 0,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const result = calculate.getCanvasCoordsFromTextSearchCoords(10, 10);

      // OCR Y is NOT flipped (top-left origin), unlike pattern coords (bottom-left origin)
      expect(result).toEqual({ x: -1859.6, y: -1358.6 });
    });

    it('should calculate canvas coordinates from OCR coordinates if origin is center and image is scaled with 3', () => {
      jest.spyOn(Calculate, 'determineTopLeft').mockReturnValue({ x: 10, y: 20 } as fabric.Point);

      const backgroundImage = {
        calcACoords: () => {
          return {};
        },
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        scaleX: 3,
        scaleY: 3,
        angle: 0,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const result = calculate.getCanvasCoordsFromTextSearchCoords(10, 10);

      expect(result).toEqual({ x: -5891.6, y: -4238.6 });
    });

    it('should calculate canvas coordinates from OCR coordinates if origin is center and drawing is rotated with 90 degrees', () => {
      jest.spyOn(Calculate, 'determineTopLeft').mockReturnValue({ x: 50, y: 60 } as fabric.Point);

      const backgroundImage = {
        calcACoords: () => {
          return {};
        },
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        scaleX: 1,
        scaleY: 1,
        angle: 90,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const result = calculate.getCanvasCoordsFromTextSearchCoords(10, 10);

      // center = (img.left, img.top) = (150, 75) for originX/Y: 'center'
      // x=-1856, y=-1355 rotated 90° CW around (150,75): x'=150+1430=1580, y'=75-2006=-1931
      expect(result).toEqual({ x: 1583.6, y: -1934.6 });
    });

    it('should calculate canvas coordinates from OCR coordinates if origin is not center', () => {
      jest.spyOn(Calculate, 'determineTopLeft').mockReturnValue({ x: 10, y: 20 } as fabric.Point);

      const backgroundImage = {
        calcACoords: () => {
          return {};
        },
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'left',
        originY: 'top',
        scaleX: 1,
        scaleY: 1,
        angle: 0,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const result = calculate.getCanvasCoordsFromTextSearchCoords(10, 10);

      // No half-width/height offset applied; result = ocrCoord / ratio + img.left/top
      expect(result.x).toBeCloseTo(156.4);
      expect(result.y).toBeCloseTo(81.4);
    });

    it('should correctly scale OCR coordinates when DPI differs from PNG_CONVERSION_DPI', () => {
      jest.spyOn(Calculate, 'determineTopLeft').mockReturnValue({ x: 10, y: 20 } as fabric.Point);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'dpi', 'get').mockReturnValue(signal(150));

      const backgroundImage = {
        calcACoords: () => {
          return {};
        },
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        scaleX: 1,
        scaleY: 1,
        angle: 0,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const result = calculate.getCanvasCoordsFromTextSearchCoords(10, 10);

      // dpi = 150 → vectorRasterDpiRatio = PNG_CONVERSION_DPI(150) / 150 = 1.0
      // x = 10 / 1.0 - (4032 / 2) + 150 = -1856
      // y = 10 / 1.0 - (2880 / 2) + 75 = -1355
      expect(result).toEqual({ x: -1856, y: -1355 });
    });
  });

  describe('getPatternCoordsFromCanvasCoords', () => {
    it('should calculate pattern top and left coordinates form canvas coords if origin is center and drawing is not rotated', () => {
      jest.spyOn(Calculate, 'determineTopLeft').mockReturnValue({ x: 10, y: 20 } as fabric.Point);

      const backgroundImage = {
        calcACoords: () => {
          return {};
        },
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        scaleX: 1,
        scaleY: 1,
        angle: 0,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const result = calculate.getPatternCoordsFromCanvasCoords(10, 10);

      expect(result).toEqual({ x: 2931.25, y: 2351.5625 });
    });

    it('should calculate pattern top and left coordinates form canvas coords if origin is center and image is scaled with 3', () => {
      jest.spyOn(Calculate, 'determineTopLeft').mockReturnValue({ x: 10, y: 20 } as fabric.Point);

      const backgroundImage = {
        calcACoords: () => {
          return {};
        },
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        scaleX: 3,
        scaleY: 3,
        angle: 0,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const result = calculate.getPatternCoordsFromCanvasCoords(10, 10);

      expect(result).toEqual({ x: 9231.25, y: 6851.5625 });
    });

    it('should calculate pattern top and left coordinates form canvas coords if origin is center and drawing is rotated with 90 degrees', () => {
      jest.spyOn(Calculate, 'determineTopLeft').mockReturnValue({ x: 50, y: 60 } as fabric.Point);

      const backgroundImage = {
        calcACoords: () => {
          return {};
        },
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        scaleX: 1,
        scaleY: 1,
        angle: 90,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const result = calculate.getPatternCoordsFromCanvasCoords(10, 10);

      expect(result).toEqual({ x: 3048.4375, y: 2031.25 });
    });

    it('should calculate pattern top and left coordinates form canvas coords if origin is not center', () => {
      jest.spyOn(Calculate, 'determineTopLeft').mockReturnValue({ x: 10, y: 20 } as fabric.Point);

      const backgroundImage = {
        calcACoords: () => {
          return {};
        },
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'left',
        originY: 'left',
        scaleX: 1,
        scaleY: 1,
        angle: 0,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const result = calculate.getPatternCoordsFromCanvasCoords(10, 10);

      expect(result).toEqual({ x: -218.75, y: 4601.5625 });
    });
  });

  describe('determineTopLeft', () => {
    it('should return x and y coordinates that have both a negative x and y value', () => {
      jest.restoreAllMocks();
      const imgCoordinates = <any>{
        tl: {
          x: 10,
          y: -20,
        },
        br: {
          x: 30,
          y: 40,
        },
        bl: {
          x: -50,
          y: -60,
        },
        tr: {
          x: -70,
          y: 80,
        },
      };

      const coords = Calculate.determineTopLeft(imgCoordinates);
      expect(coords.x).toEqual(imgCoordinates.bl.x);
      expect(coords.y).toEqual(imgCoordinates.bl.y);
    });
  });

  describe('determineBoundingBox', () => {
    it('should calculate a bounding box that reflects the maximum space occupied by the image on the canvas and return top, left, width, and height', () => {
      const boxSpy = jest.spyOn(fabric.util as any, 'makeBoundingBoxFromPoints');

      const coords = {
        tl: { x: -250, y: -500 },
        tr: { x: 250, y: -500 },
        br: { x: 250, y: 500 },
        bl: { x: -250, y: 500 },
      };

      const expected = { top: -500, left: -250, width: 500, height: 1000 };

      const result = Calculate.determineBoundingBox(coords);

      expect(result).toEqual(expected);
      expect(boxSpy).toHaveBeenCalledWith([coords.bl, coords.br, coords.tl, coords.tr]);
    });
  });

  describe('isPointInPolygon', () => {
    let workspace;
    beforeEach(() => {
      workspace = [
        { x: -224.84, y: -390.2799999999999 },
        { x: -224.83999999999997, y: -348.87999999999994 },
        { x: -150.79999999999998, y: -348.87999999999994 },
        { x: -150.8, y: -390.2799999999999 },
      ];
    });

    it('should return false if points are outside of polygon', function () {
      const areInside = Calculate.isPointInPolygon({ x: -225, y: -391.5 }, workspace);

      expect(areInside).toBe(false);
    });

    it('should return true if points are inside of polygon', function () {
      const areInside = Calculate.isPointInPolygon({ x: -197.26999999999998, y: -389.7299999999999 }, workspace);

      expect(areInside).toBe(true);
    });
  });

  describe('edge proximity', () => {
    const createEdges = (): Array<[fabric.Point, fabric.Point]> => [[new fabric.Point(10, 0), new fabric.Point(20, 0)]];

    it('should return true when a point is within the edge tolerance', () => {
      expect(Calculate.isPointNearEdges(new fabric.Point(15, 4), createEdges(), 5)).toBe(true);
    });

    it('should return false when a point is outside the edge tolerance', () => {
      expect(Calculate.isPointNearEdges(new fabric.Point(15, 6), createEdges(), 5)).toBe(false);
    });

    it('should return the nearest endpoint distance when the projection is outside the segment', () => {
      expect(Calculate.distancePointToSegment(0, 0, 10, 0, 20, 0)).toBe(10);
    });

    it('should return the perpendicular distance when the projection is on the segment', () => {
      expect(Calculate.distancePointToSegment(10, 5, 0, 0, 20, 0)).toBe(5);
    });

    it('should return the vertex distance when the segment has zero length', () => {
      expect(Calculate.distancePointToSegment(3, 4, 0, 0, 0, 0)).toBe(5);
    });
  });
});
