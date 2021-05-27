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
