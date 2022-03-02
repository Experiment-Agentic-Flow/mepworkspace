import { ScaleType } from '@hcworkspace/data-models/estimate-models';
import { ImageName } from '@hcworkspace/shared/annotations/model';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Config from '../config/config';
import Calculate from './calculate';

describe('Calculate', () => {
  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    spyOn(ActiveCanvas.polygonAreaText, 'set');
    spyOn(ActiveCanvas.polygonLengthText, 'set');

    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
  });

  let polygon;
  beforeEach(() => {
    polygon = new fabric.Polygon([
      { x: 0, y: 0 },
      { x: 0, y: 100 },
      { x: 50, y: 50 },
    ]);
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
        Calculate.setAndRenderPolygonArea(polygon);

        expect(ActiveCanvas.polygonAreaText.set).toHaveBeenCalledWith({
          left: 50,
          top: 75,
          text: 'area: 2500.00ft',
        });
        expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(ActiveCanvas.polygonAreaText);
      });

      it('should remove area text before adding if it is already on the canvas', () => {
        ActiveCanvas.polygonAreaText.canvas = ActiveCanvas.canvas;

        Calculate.setAndRenderPolygonArea(polygon);

        expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(ActiveCanvas.polygonAreaText);
        expect(ActiveCanvas.canvas.remove).toHaveBeenCalledBefore(ActiveCanvas.canvas.add as jasmine.Spy);
      });
    });

    describe('if drawing does NOT have scale', () => {
      beforeEach(() => {
        Config.DRAWINGSCALE.scaleType = ScaleType.NoScale;
      });

      it('should not set area text', () => {
        Calculate.setAndRenderPolygonArea(polygon);

        expect(ActiveCanvas.polygonAreaText.set).not.toHaveBeenCalled();
        expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
      });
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
        Calculate.setAndRenderPolygonPerimeter(polygon);

        expect(ActiveCanvas.polygonLengthText.set).toHaveBeenCalledWith({
          left: 25,
          top: 50,
          text: 'perimeter: 241.42ft',
        });
        expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(ActiveCanvas.polygonLengthText);
      });

      it('should remove perimeter text before adding if it is already on the canvas', () => {
        ActiveCanvas.polygonLengthText.canvas = ActiveCanvas.canvas;

        Calculate.setAndRenderPolygonPerimeter(polygon);

        expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(ActiveCanvas.polygonLengthText);
        expect(ActiveCanvas.canvas.remove).toHaveBeenCalledBefore(ActiveCanvas.canvas.add as jasmine.Spy);
      });
    });

    describe('if drawing does NOT have scale', () => {
      beforeEach(() => {
        Config.DRAWINGSCALE.scaleType = ScaleType.NoScale;
      });

      it('should not set area text', () => {
        Calculate.setAndRenderPolygonPerimeter(polygon);
       
        expect(ActiveCanvas.polygonLengthText.set).not.toHaveBeenCalled();
        expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
      });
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
    let calcCoords;
    beforeEach(() => {
      const imgCoordinates = <any>{
        tl: {
          x: 10,
          y: 20,
        },
        br: {
          x: 30,
          y: 40,
        },
        bl: {
          x: 50,
          y: 60,
        },
        tr: {
          x: 70,
          y: 80,
        },
      };
      calcCoords = jasmine.createSpy('calcCoords').and.returnValue(imgCoordinates);
    });

    it('should calculate canvas top and left coordinates from pattern if origin is center and drawing is not rotated', () => {
      const backgroundImage = {
        calcCoords,
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        angle: 0,
      } as any as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const result = Calculate.getCanvasCoordsFromPatternCoords(10, 10);

      expect(result).toEqual({ x: -1859.6, y: 1508.6 });
    });

    it('should calculate canvas top and left coordinates from pattern if origin is center and drawing is rotated with 90 degrees', () => {
      const backgroundImage = {
        calcCoords,
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        angle: 90,
      } as any as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const result = Calculate.getCanvasCoordsFromPatternCoords(10, 10);

      expect(result).toEqual({ x: 2057.4, y: -1273.6 });
    });

    it('should calculate canvas top and left coordinates from pattern if origin is not center', () => {
      const backgroundImage = {
        calcCoords,
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'left',
        originY: 'left',
        angle: 0,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const result = Calculate.getCanvasCoordsFromPatternCoords(10, 10);

      expect(result.x).toBeCloseTo(156.4);
      expect(result.y).toBeCloseTo(2948.6);
    });
  });

  describe('getPatternCoordsFromCanvasCoords', () => {
    let calcCoords;
    beforeEach(() => {
      const imgCoordinates = <any>{
        tl: {
          x: 10,
          y: 20,
        },
        br: {
          x: 30,
          y: 40,
        },
        bl: {
          x: 50,
          y: 60,
        },
        tr: {
          x: 70,
          y: 80,
        },
      };
      calcCoords = jasmine.createSpy('calcCoords').and.returnValue(imgCoordinates);
    });

    it('should calculate pattern top and left coordinates form canvas coords if origin is center and drawing is not rotated', () => {
      const backgroundImage = {
        calcCoords,
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        angle: 0,
      } as any as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const result = Calculate.getPatternCoordsFromCanvasCoords(10, 10);

      expect(result).toEqual({ x: 2931.25, y: 2351.5625 });
    });

    it('should calculate pattern top and left coordinates form canvas coords if origin is center and drawing is rotated with 90 degrees', () => {
      const backgroundImage = {
        calcCoords,
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        angle: 90,
      } as any as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const result = Calculate.getPatternCoordsFromCanvasCoords(10, 10);

      expect(result).toEqual({ x: 2015.625, y: -3189.0625 });
    });

    it('should calculate pattern top and left coordinates form canvas coords if origin is not center', () => {
      const backgroundImage = {
        calcCoords,
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'left',
        originY: 'left',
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
        name: ImageName.original
      } as any as fabric.Image;

      const revisedImage = {       
        width: 2000,
        height: 3000,
        name: ImageName.revised
      } as any as fabric.Image;
      ActiveCanvas.backgroundCanvas.add(originalImage);
      ActiveCanvas.backgroundCanvas.add(revisedImage);

      const result = Calculate.getCoordinatesWithOriginTopLeft(150,800,ImageName.original);

      expect(result).toEqual({ x: 1850, y: 2300 });
    });
    
    it('should calculate coordinantes based on top left origin depending on the image name being revised ', () => {
      const originalImage = {       
        width: 4000,
        height: 3000,
        name: ImageName.original
      } as any as fabric.Image;

      const revisedImage = {       
        width: 2000,
        height: 3000,
        name: ImageName.revised
      } as any as fabric.Image;
      ActiveCanvas.backgroundCanvas.add(originalImage);
      ActiveCanvas.backgroundCanvas.add(revisedImage);

      const result = Calculate.getCoordinatesWithOriginTopLeft(350,750,ImageName.revised);

      expect(result).toEqual({ x: 650, y: 2250 });
    });
    
  });

  describe('determineTopLeft', () => {
    let imgCoordinates;
    beforeEach(() => {
      imgCoordinates = <any>{
        tl: {
          x: 10,
          y: 20,
        },
        br: {
          x: 30,
          y: 40,
        },
        bl: {
          x: 50,
          y: 60,
        },
        tr: {
          x: 70,
          y: 80,
        },
      };
    });

    [0, 360].forEach((value) => {
      it(`should return top left position if rotation is ${value}`, () => {
        const coords = Calculate.determineTopLeft(imgCoordinates, value, value);
        expect(coords.x).toEqual(imgCoordinates.tl.x);
        expect(coords.y).toEqual(imgCoordinates.tl.y);
      });
    });

    it(`should return bottom right position if rotation is 180`, () => {
      const coords = Calculate.determineTopLeft(imgCoordinates, 180, 180);
      expect(coords.x).toEqual(imgCoordinates.br.x);
      expect(coords.y).toEqual(imgCoordinates.br.y);
    });

    [90, 450, 810, 1170, -270, -630, -990, -1350].forEach((value) => {
      it(`should return bottom left position if rotation is ${value}`, () => {
        const coords = Calculate.determineTopLeft(imgCoordinates, value, value);
        expect(coords.x).toEqual(imgCoordinates.bl.x);
        expect(coords.y).toEqual(imgCoordinates.bl.y);
      });
    });

    [-90, 270].forEach((value) => {
      it(`should return top right position if rotation is ${value}`, () => {
        const coords = Calculate.determineTopLeft(imgCoordinates, value, value);
        expect(coords.x).toEqual(imgCoordinates.tr.x);
        expect(coords.y).toEqual(imgCoordinates.tr.y);
      });
    });

    it(`should return top left position if rotation is not multiple of 90`, () => {
      const coords = Calculate.determineTopLeft(imgCoordinates, 15, 15);
      expect(coords.x).toEqual(imgCoordinates.tl.x);
      expect(coords.y).toEqual(imgCoordinates.tl.y);
    });
  });
});
