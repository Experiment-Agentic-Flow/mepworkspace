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

  describe('getShowDrawingComparePanel()', () => {
    it('should return the current showDrawingComparePanel state', () => {
      state.drawingCompare.showDrawingComparePanel = false;
      const result = DrawingCompareSelectors.getShowDrawingComparePanel(state);
      expect(result).toEqual(false);

      const state2 = {
        drawingCompare: {
          ...initialDrawingCompareState,
          showDrawingComparePanel: true,
        },
      };

      const result2 = DrawingCompareSelectors.getShowDrawingComparePanel(state2);
      expect(result2).toEqual(true);
    });
  });

  describe('getShowNewVersionOverlay()', () => {
    it('should return the current showNewVersionOverlay state', () => {
      state.drawingCompare.showNewVersionOverlay = false;
      const result = DrawingCompareSelectors.getShowNewVersionOverlay(state);
      expect(result).toEqual(false);

      const state2 = {
        drawingCompare: {
          ...initialDrawingCompareState,
          showNewVersionOverlay: true,
        },
      };

      const result2 = DrawingCompareSelectors.getShowNewVersionOverlay(state2);
      expect(result2).toEqual(true);
    });
  });

  describe('getShowNewVersionToast()', () => {
    it('should return the current showNewVersionToast state', () => {
      state.drawingCompare.showNewVersionToast = false;
      const result = DrawingCompareSelectors.getShowNewVersionToast(state);
      expect(result).toEqual(false);

      const state2 = {
        drawingCompare: {
          ...initialDrawingCompareState,
          showNewVersionToast: true,
        },
      };

      const result2 = DrawingCompareSelectors.getShowNewVersionToast(state2);
      expect(result2).toEqual(true);
    });
  });

  describe('getDrawingCompareMode()', () => {
    it('should return the current drawingCompareMode state', () => {
      state.drawingCompare.drawingCompareMode = false;

      let result: boolean;
      result = DrawingCompareSelectors.getDrawingCompareMode(state);
      expect(result).toEqual(false);

      state = {
        drawingCompare: {
          ...initialDrawingCompareState,
          drawingCompareMode: true,
        },
      };

      result = DrawingCompareSelectors.getDrawingCompareMode(state);
      expect(result).toEqual(true);
    });
  });
});
