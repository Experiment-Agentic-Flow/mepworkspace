import { ScaleType } from '@hcworkspace/data-models/estimate-models';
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
});
