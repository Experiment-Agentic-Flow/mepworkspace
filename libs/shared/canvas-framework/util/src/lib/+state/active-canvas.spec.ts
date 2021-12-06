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
    it('it should setPosition for each canvas', () => {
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
