import ActiveCanvas from '../+state/active-canvas';
import Utilities from './utilities';

describe('Utilities', () => {
  describe('getDetailScale', () => {
    it('should return falsy detailScaleMultiplier if not in a workspace', () => {
      // see MANTA-2858, HON-8654
      ActiveCanvas.canvas = <any>{ getObjects: jasmine.createSpy().and.returnValue([]) };
      const detailScale = Utilities.getDetailScale({});
      expect(detailScale.detailScaleMultiplier).toBeFalsy();
    });
  });

  describe('remove()', function () {
    let objToRemove;
    beforeEach(function () {
      objToRemove = {
        canvas: { remove: jasmine.createSpy('obj canvas remove') },
      };
    });

    it('should return falsy if no canvas to remove from', function () {
      delete objToRemove.canvas;
      const result = Utilities.remove(objToRemove);
      expect(result).toBeFalsy();
    });

    it(`remove from object's canvas`, function () {
      const result = Utilities.remove(objToRemove);

      expect(objToRemove.canvas.remove).toHaveBeenCalledWith(objToRemove);
      expect(result).toBe(objToRemove.canvas);
    });

    it(`remove from given canvas`, function () {
      const givenCanvas: any = { remove: jasmine.createSpy('given canvas remove') };

      const result = Utilities.remove(objToRemove, givenCanvas);

      expect(givenCanvas.remove).toHaveBeenCalledWith(objToRemove);
      expect(objToRemove.canvas.remove).not.toHaveBeenCalled();
      expect(result).toBe(givenCanvas);
    });
  });

  describe('clearCanvasTextObjects()', () => {
    [
      'line1Text',
      'polygonLengthText',
      'polygonAreaText',
      'circleLengthText',
      'circleAreaText',
      'rectangleLengthText',
      'rectangleAreaText',
    ].forEach((textObjectName) => {
      it(`should remove ActiveCanvas.${textObjectName} from canvas`, () => {
        ActiveCanvas.canvas = { remove: jasmine.createSpy() } as any;
        Utilities.clearCanvasTextObjects();
        expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(ActiveCanvas[textObjectName]);
      });
    });
  });
});
