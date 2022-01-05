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
