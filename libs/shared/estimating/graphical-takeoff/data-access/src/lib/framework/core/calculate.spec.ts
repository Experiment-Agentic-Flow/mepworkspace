import { ImageName } from '@hcworkspace/shared/estimating/annotations/model';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import Config from '../config/config';
import Calculate from './calculate';
import { CanvasBackgroundManager } from './canvas-background.manager';
import { TestBed } from '@angular/core/testing';
import { LocalizationUtilities } from './localization-utilities';
import { MockService } from 'ng-mocks';

describe('Calculate', () => {
  let calculate: Calculate;
  let localizationUtilities: LocalizationUtilities;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    spyOn(ActiveCanvas.polygonAreaText, 'set');
    spyOn(ActiveCanvas.polygonLengthText, 'set');

    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();

    spyOn(CanvasBackgroundManager, 'getDpi').and.returnValue(96);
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

    calculate = TestBed.configureTestingModule({
      providers: [
        {
          provide: LocalizationUtilities,
          useValue: localizationUtilities,
        },
      ],
    }).inject(Calculate);
  });

  describe('setAndRenderPolygonArea()', () => {
    describe('if drawing has scale', () => {
      beforeEach(() => {
        Config.DRAWINGSCALE.scaleType = ScaleType.Metric;
      });

      it('should set area text', () => {
        Config.SCALEMULTIPLIER = 1;
        Config.DRAWINGSCALE.drawingUoM.abbreviation = 'ft';
        Config.area = 'area';

        polygon = new fabric.Polygon([
          { x: 0, y: 0 },
          { x: 0, y: 100 },
          { x: 50, y: 50 },
        ]);
        (localizationUtilities.localizeNumber as jasmine.Spy).and.returnValue('2500.00ft');

        calculate.setAndRenderPolygonArea(polygon);

        expect(ActiveCanvas.polygonAreaText.set).toHaveBeenCalledWith({
          left: 50,
          top: 75,
          text: 'area: 2500.00ft',
        });
        expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(ActiveCanvas.polygonAreaText);
      });

      it('should remove area text before adding if it is already on the canvas', () => {
        ActiveCanvas.polygonAreaText.canvas = ActiveCanvas.canvas;

        calculate.setAndRenderPolygonArea(polygon);

        expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(ActiveCanvas.polygonAreaText);
        expect(ActiveCanvas.canvas.remove).toHaveBeenCalledBefore(ActiveCanvas.canvas.add as jasmine.Spy);
      });
    });

    describe('if drawing does NOT have scale', () => {
      beforeEach(() => {
        Config.DRAWINGSCALE.scaleType = ScaleType.NoScale;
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
      beforeEach(() => {
        Config.DRAWINGSCALE.scaleType = ScaleType.Metric;
      });

      it('should set area text', () => {
        Config.SCALEMULTIPLIER = 1;
        Config.DRAWINGSCALE.drawingUoM.abbreviation = 'ft';
        Config.perimeter = 'perimeter';

        polygon = new fabric.Polygon([
          { x: 0, y: 0 },
          { x: 0, y: 100 },
          { x: 50, y: 50 },
        ]);
        (localizationUtilities.localizeNumber as jasmine.Spy).and.returnValue('241.42ft');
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
        expect(ActiveCanvas.canvas.remove).toHaveBeenCalledBefore(ActiveCanvas.canvas.add as jasmine.Spy);
      });
    });

    describe('if drawing does NOT have scale', () => {
      beforeEach(() => {
        Config.DRAWINGSCALE.scaleType = ScaleType.NoScale;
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
    beforeEach(() => {
      Config.DRAWINGSCALE = Config.getDefaultScale();
    });

    [null, undefined].forEach(function (value) {
      it(`should return default scale multiplier for scale = ${value}`, function () {
        expect(Calculate.getScaleMultiplier(value)).toEqual(1);
      });
    });

    it('should return default scale multiplier for default scale', function () {
      expect(Calculate.getScaleMultiplier(Config.DRAWINGSCALE)).toEqual(1);
    });

    it('should return scale multiplier for metric screenUoM scale', function () {
      const scale = {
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
      };

      const result = Calculate.getScaleMultiplier(scale);
      expect(result).toEqual(0.026458333333333334);
    });

    it('should return scale multiplier for metric drawingUoM scale', function () {
      const scale = {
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
      };

      const result = Calculate.getScaleMultiplier(scale);
      expect(result).toEqual(0.005291666666666667);
    });

    it('should return scale multiplier for non metric screenUoM scale', function () {
      const scale = {
        drawingLength: 1,
        screenLength: 2,
        drawingUoM: {
          abbreviation: 'Ft',
          id: 'id',
          isMetric: false,
          name: 'Feet',
        },
        screenUoM: { abbreviation: 'In', id: 'id1', isMetric: false, name: 'Inches' },
      };

      const result = Calculate.getScaleMultiplier(scale);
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
      spyOn(Calculate, 'determineTopLeft').and.returnValue({ x: 10, y: 20 });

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

      const result = Calculate.getCanvasCoordsFromPatternCoords(10, 10);

      expect(result).toEqual({ x: -1859.6, y: 1508.6 });
    });

    it('should calculate canvas top and left coordinates from pattern if origin is center and image is scaled with 3', () => {
      spyOn(Calculate, 'determineTopLeft').and.returnValue({ x: 10, y: 20 });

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

      const result = Calculate.getCanvasCoordsFromPatternCoords(10, 10);

      expect(result).toEqual({ x: -5891.6, y: 4388.6 });
    });

    it('should calculate canvas top and left coordinates from pattern if origin is center and drawing is rotated with 90 degrees', () => {
      spyOn(Calculate, 'determineTopLeft').and.returnValue({ x: 50, y: 60 });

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

      const result = Calculate.getCanvasCoordsFromPatternCoords(10, 10);

      expect(result).toEqual({ x: 2057.4, y: -1273.6 });
    });

    it('should calculate canvas top and left coordinates from pattern if origin is not center', () => {
      spyOn(Calculate, 'determineTopLeft').and.returnValue({ x: 10, y: 20 });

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

      const result = Calculate.getCanvasCoordsFromPatternCoords(10, 10);

      expect(result.x).toBeCloseTo(156.4);
      expect(result.y).toBeCloseTo(2948.6);
    });
  });

  describe('getPatternCoordsFromCanvasCoords', () => {
    it('should calculate pattern top and left coordinates form canvas coords if origin is center and drawing is not rotated', () => {
      spyOn(Calculate, 'determineTopLeft').and.returnValue({ x: 10, y: 20 });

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

      const result = Calculate.getPatternCoordsFromCanvasCoords(10, 10);

      expect(result).toEqual({ x: 2931.25, y: 2351.5625 });
    });

    it('should calculate pattern top and left coordinates form canvas coords if origin is center and image is scaled with 3', () => {
      spyOn(Calculate, 'determineTopLeft').and.returnValue({ x: 10, y: 20 });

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

      const result = Calculate.getPatternCoordsFromCanvasCoords(10, 10);

      expect(result).toEqual({ x: 9231.25, y: 6851.5625 });
    });

    it('should calculate pattern top and left coordinates form canvas coords if origin is center and drawing is rotated with 90 degrees', () => {
      spyOn(Calculate, 'determineTopLeft').and.returnValue({ x: 50, y: 60 });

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

      const result = Calculate.getPatternCoordsFromCanvasCoords(10, 10);

      expect(result).toEqual({ x: 2015.625, y: -3189.0625 });
    });

    it('should calculate pattern top and left coordinates form canvas coords if origin is not center', () => {
      spyOn(Calculate, 'determineTopLeft').and.returnValue({ x: 10, y: 20 });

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

      const result = Calculate.getPatternCoordsFromCanvasCoords(10, 10);

      expect(result).toEqual({ x: -218.75, y: 4601.5625 });
    });
  });

  describe('getCoordinatesWithOriginTopLeft', () => {
    it('should calculate coordinantes based on top left origin depending on the image name being original ', () => {
      const originalImage = {
        width: 4000,
        height: 3000,
        name: ImageName.original,
      } as fabric.Image;

      const revisedImage = {
        width: 2000,
        height: 3000,
        name: ImageName.revised,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.add(originalImage);
      ActiveCanvas.backgroundCanvas.add(revisedImage);

      const result = Calculate.getCoordinatesWithOriginTopLeft(150, 800, ImageName.original);

      expect(result).toEqual({ x: 1850, y: 2300 });
    });

    it('should calculate coordinantes based on top left origin depending on the image name being revised ', () => {
      const originalImage = {
        width: 4000,
        height: 3000,
        name: ImageName.original,
      } as fabric.Image;

      const revisedImage = {
        width: 2000,
        height: 3000,
        name: ImageName.revised,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.add(originalImage);
      ActiveCanvas.backgroundCanvas.add(revisedImage);

      const result = Calculate.getCoordinatesWithOriginTopLeft(350, 750, ImageName.revised);

      expect(result).toEqual({ x: 650, y: 2250 });
    });
  });

  describe('determineTopLeft', () => {
    it('should return x and y coordinantes that have both a negative x and y value', () => {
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
      const boxSpy = spyOn(fabric.util as any, 'makeBoundingBoxFromPoints').and.callThrough();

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
});
