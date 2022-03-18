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
    it('should calculate canvas top and left coordinates from pattern if origin is center and drawing is not rotated', () => {
      spyOn(Calculate,"determineTopLeft").and.returnValue({x:10,y:20})
      
      const backgroundImage = {
        calcCoords: () => {return {}},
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
      spyOn(Calculate,"determineTopLeft").and.returnValue({x:50,y:60})
      
      const backgroundImage = {
        calcCoords: () => {return {}},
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
      spyOn(Calculate,"determineTopLeft").and.returnValue({x:10,y:20})
      
      const backgroundImage = {
        calcCoords: () => {return {}},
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
    it('should calculate pattern top and left coordinates form canvas coords if origin is center and drawing is not rotated', () => {
      spyOn(Calculate,"determineTopLeft").and.returnValue({x:10,y:20})
      
      const backgroundImage = {
        calcCoords: () => {return {}},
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
      spyOn(Calculate,"determineTopLeft").and.returnValue({x:50,y:60})
      
      const backgroundImage = {
        calcCoords: () => {return {}},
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
      spyOn(Calculate,"determineTopLeft").and.returnValue({x:10,y:20})
      
      const backgroundImage = {
        calcCoords: () => {return {}},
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

  describe('transposeWidthAndHeight', () => {
    describe('drawing originally potrait', () => {
      it('should return true if the average absolute x value is greater than the average absolute y value and the drawing height is greater than the width', () => {
        const imgCoordinates = <any>{
          tl: {
            x: -100,
            y: 20,
          },
          br: {
            x: -20,
            y: 100,
          },
          bl: {
            x: -50,
            y: 40,
          },
          tr: {
            x: -70,
            y: 60,
          },
        };
  
        const isLandscape = Calculate.transposeWidthAndHeight(imgCoordinates,1000,500);
        expect(isLandscape).toEqual(true);      
      });

      it('should return false if the average absolute y value is greater than the average absolute x value and the drawing height is greater than the width', () => {
        const imgCoordinates = <any>{
          tl: {
            y: -100,
            x: 20,
          },
          br: {
            y: -20,
            x: 100,
          },
          bl: {
            y: -50,
            x: 40,
          },
          tr: {
            y: -70,
            x: 60,
          },
        };

        const isLandscape = Calculate.transposeWidthAndHeight(imgCoordinates,1000,500);
        expect(isLandscape).toEqual(false);      
      });
    })
    describe('drawing originally landscape', () => {
      it('should return false if the average absolute x value is greater than the average absolute y value and the drawing width is greater than the height', () => {
        const imgCoordinates = <any>{
          tl: {
            x: -100,
            y: 20,
          },
          br: {
            x: -20,
            y: 100,
          },
          bl: {
            x: -50,
            y: 40,
          },
          tr: {
            x: -70,
            y: 60,
          },
        };
  
        const isLandscape = Calculate.transposeWidthAndHeight(imgCoordinates,500,1000);
        expect(isLandscape).toEqual(false);      
      });

      it('should return true if the average absolute y value is greater than the average absolute x value and the drawing width is greater than the height', () => {
        const imgCoordinates = <any>{
          tl: {
            y: -100,
            x: 20,
          },
          br: {
            y: -20,
            x: 100,
          },
          bl: {
            y: -50,
            x: 40,
          },
          tr: {
            y: -70,
            x: 60,
          },
        };

        const isLandscape = Calculate.transposeWidthAndHeight(imgCoordinates,500,1000);
        expect(isLandscape).toEqual(true);      
      });
    });
  });
});
