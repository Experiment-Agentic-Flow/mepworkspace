import { initialDrawingCompareState } from './drawing-compare.reducer';
import * as DrawingCompareSelectors from './drawing-compare.selectors';

describe('DrawingCompare Selectors', () => {
  let state;

  beforeEach(() => {
    state = {
      drawingCompare: {
        ...initialDrawingCompareState,
      },
    };
  });

  describe('getDrawingCompareState()', () => {
    it('should return the full state', () => {
      const result = DrawingCompareSelectors.getDrawingCompareState(state);

      const expected = {
        ...initialDrawingCompareState,
      };

      expect(result).toEqual(expected);
    });
  });

  describe('getNewVersionOverlayToggle()', () => {
    it('should return the current newVersionOverlayToggle state', () => {
      state.drawingCompare.newVersionOverlayToggle = false;
      const result = DrawingCompareSelectors.getNewVersionOverlayToggle(state);
      expect(result).toEqual(false);

      const state2 = {
        drawingCompare: {
          ...initialDrawingCompareState,
          newVersionOverlayToggle: true,
        },
      };

      const result2 = DrawingCompareSelectors.getNewVersionOverlayToggle(state2);
      expect(result2).toEqual(true);
    });
  });
});
