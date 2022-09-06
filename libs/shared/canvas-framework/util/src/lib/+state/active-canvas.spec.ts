import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import { PositionSettings } from '../extensions/fabric.extensions.annotation-canvas';
import ActiveCanvas from './active-canvas';

describe('Active Canvas', () => {
  beforeEach(() => {
    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();
  });

  describe('setPosition', () => {
    it('should setPosition for each canvas', () => {
      const settings: PositionSettings = {
        x: 100,
        y: 150,
        scale: 1 / 16,
      };

      ActiveCanvas.setPosition(settings);

      expect(ActiveCanvas.backgroundCanvas.requestSetPosition).not.toHaveBeenCalled();
      expect(ActiveCanvas.backgroundCanvas.setPosition).toHaveBeenCalledWith(settings);
      expect(ActiveCanvas.canvas.requestSetPosition).toHaveBeenCalledWith(settings);
      expect(ActiveCanvas.canvas.setPosition).not.toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.requestSetPosition).not.toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.setPosition).toHaveBeenCalledWith(settings);
    });
  });

  describe('absolutePan', () => {
    it('should absolte pan the background and other canvases', () => {
      spyOn(ActiveCanvas, 'requestRenderAll');
      (ActiveCanvas.backgroundCanvas.absolutePan as jasmine.Spy).and.callFake(function () {
        this.viewportTransform = [10, 0, 0, 0, 40, 50, 0];
        return this;
      });

      ActiveCanvas.absolutePan(<any>{ x: 0, y: 1 });

      const expectedPosition = { scale: 10, x: 40, y: 50 };
      expect(ActiveCanvas.canvas.requestSetPosition).toHaveBeenCalledWith(expectedPosition);
      expect(ActiveCanvas.canvas.setPosition).not.toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.setPosition).toHaveBeenCalledWith(expectedPosition);
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('relativePan', () => {
    it('should relative pan the background and other canvases', () => {
      spyOn(ActiveCanvas, 'requestRenderAll');
      (ActiveCanvas.backgroundCanvas.relativePan as jasmine.Spy).and.callFake(function () {
        this.viewportTransform = [10, 0, 0, 0, 40, 50, 0];
        return this;
      });

      ActiveCanvas.relativePan(<any>{ x: 0, y: 1 });

      const expectedPosition = { scale: 10, x: 40, y: 50 };
      expect(ActiveCanvas.canvas.requestSetPosition).toHaveBeenCalledWith(expectedPosition);
      expect(ActiveCanvas.canvas.setPosition).not.toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.setPosition).toHaveBeenCalledWith(expectedPosition);
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('setZoom', () => {
    it('should set given zoom to background and other canvases', () => {
      spyOn(ActiveCanvas, 'requestRenderAll');
      (ActiveCanvas.backgroundCanvas.setZoom as jasmine.Spy).and.callFake(function () {
        this.viewportTransform = [10, 0, 0, 0, 40, 50, 0];
        return this;
      });

      ActiveCanvas.setZoom(6);

      const expectedPosition = { scale: 10, x: 40, y: 50 };
      expect(ActiveCanvas.canvas.requestSetPosition).toHaveBeenCalledWith(expectedPosition);
      expect(ActiveCanvas.canvas.setPosition).not.toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.setPosition).toHaveBeenCalledWith(expectedPosition);
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('zoomToPoint', () => {
    it('should zoom background and other canvases to given point', () => {
      spyOn(ActiveCanvas, 'requestRenderAll');
      (ActiveCanvas.backgroundCanvas.zoomToPoint as jasmine.Spy).and.callFake(function () {
        this.viewportTransform = [10, 0, 0, 0, 40, 50, 0];
        return this;
      });

      ActiveCanvas.zoomToPoint(<any>{ x: 0, y: 1 }, 6);

      const expectedPosition = { scale: 10, x: 40, y: 50 };
      expect(ActiveCanvas.canvas.requestSetPosition).toHaveBeenCalledWith(expectedPosition);
      expect(ActiveCanvas.canvas.setPosition).not.toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.setPosition).toHaveBeenCalledWith(expectedPosition);
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('requestRenderAll', () => {
    it('should request render all for every canvas', () => {
      ActiveCanvas.requestRenderAll();

      expect(ActiveCanvas.backgroundCanvas.requestRenderAll).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('fitToViewport()', () => {
    it('should call fitImageToViewport() with the background image', () => {
      spyOn(ActiveCanvas, 'fitImageToViewport');
      const expected = { angle: 0, width: 4032, height: 2880 } as any as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = expected;

      ActiveCanvas.fitToViewport();

      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(expected);
    });
  });

  describe('fitImageToViewport()', () => {
    beforeEach(() => {
      spyOn(ActiveCanvas, 'setZoom');
      spyOn(ActiveCanvas, 'absolutePan');
    });
    
    it('should do nothing if there is no image to use', () => {
      ActiveCanvas.fitImageToViewport(null);

      expect(ActiveCanvas.setZoom).not.toHaveBeenCalled();
      expect(ActiveCanvas.absolutePan).not.toHaveBeenCalled();
    });

    it(`should adjust pan and zoom to fit the provided image in the viewport (landscape image)`, () => {
      const calcCoords = jasmine.createSpy('calcCoords').and.callFake(() => {
        expect(ActiveCanvas.setZoom).toHaveBeenCalledWith(1);
        (ActiveCanvas.setZoom as jasmine.Spy).calls.reset();
        return {
          tl: { x: -1866, y: -1365 },
          tr: { x: 2166, y: -1365 },
          bl: { x: -1866, y: 1515 },
          br: { x: 2166, y: 1515 },
        };
      });

      const mockImage = {
        calcCoords,
        angle: 0,
        width: 4032,
        height: 2880,
        scaleX: 1,
        scaleY: 1,
      } as any as fabric.Image;
      (ActiveCanvas.backgroundCanvas.getWidth as jasmine.Spy).and.returnValue(1771);
      (ActiveCanvas.backgroundCanvas.getHeight as jasmine.Spy).and.returnValue(897);

      ActiveCanvas.fitImageToViewport(mockImage);

      const expectedZoom = 0.31145833333333334;
      const expectedPanX = -2693.076923076923;
      const expectedPanY = -1365;

      const zoom = (ActiveCanvas.setZoom as jasmine.Spy).calls.mostRecent().args[0];
      expect(zoom).toBeCloseTo(expectedZoom);

      const pan = (ActiveCanvas.absolutePan as jasmine.Spy).calls.mostRecent().args[0];
      expect(pan.x).toBeCloseTo(expectedPanX);
      expect(pan.y).toBeCloseTo(expectedPanY);
    });

    it(`should adjust pan and zoom to fit the provided image in the viewport (portrait image)`, () => {
      const calcCoords = jasmine.createSpy('calcCoords').and.callFake(() => {
        expect(ActiveCanvas.setZoom).toHaveBeenCalledWith(1);
        (ActiveCanvas.setZoom as jasmine.Spy).calls.reset();
        return {
          tl: { x: -250, y: -500 },
          tr: { x: 250, y: -500 },
          br: { x: 250, y: 500 },
          bl: { x: -250, y: 500 },
        };
      });

      const mockImage = {
        calcCoords,
        angle: 0,
        width: 500,
        height: 1000,
        scaleX: 1,
        scaleY: 1,
      } as any as fabric.Image;
      (ActiveCanvas.backgroundCanvas.getHeight as jasmine.Spy).and.returnValue(1771);
      (ActiveCanvas.backgroundCanvas.getWidth as jasmine.Spy).and.returnValue(897);

      ActiveCanvas.fitImageToViewport(mockImage);

      const expectedZoom = 1.771;
      const expectedPanX = -253.24675324675326;
      const expectedPanY = -500;

      const zoom = (ActiveCanvas.setZoom as jasmine.Spy).calls.mostRecent().args[0];
      expect(zoom).toBeCloseTo(expectedZoom);

      const pan = (ActiveCanvas.absolutePan as jasmine.Spy).calls.mostRecent().args[0];
      expect(pan.x).toBeCloseTo(expectedPanX);
      expect(pan.y).toBeCloseTo(expectedPanY);
    });
  });

  describe(`text objects' styles`, () => {
    Object.entries({
      fontSize: 14,
      fontStyle: 'bold',
      padding: 5,
      backgroundColor: '#ffffff',
      selectable: false,
    }).forEach(([styleKey, styleValue]) => {
      ['line1Text'].forEach((textObjectName) => {
        it(`${textObjectName} should have ${styleKey} = ${styleValue}`, () => {
          expect(ActiveCanvas[textObjectName][styleKey]).toEqual(styleValue);
        });
      });
    });

    Object.entries({
      fontSize: 16,
      fontStyle: 'bold',
      padding: 6,
      backgroundColor: '#ffffff',
      selectable: false,
    }).forEach(([styleKey, styleValue]) => {
      [
        'polygonAreaText',
        'polygonLengthText',
        'circleLengthText',
        'circleAreaText',
        'rectangleLengthText',
        'rectangleAreaText',
      ].forEach((textObjectName) => {
        it(`${textObjectName} should have ${styleKey} = ${styleValue}`, () => {
          expect(ActiveCanvas[textObjectName][styleKey]).toEqual(styleValue);
        });
      });
    });
  });
});
