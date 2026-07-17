import { initialDrawingCompareState } from './drawing-compare.reducer';
import * as DrawingCompareSelectors from './drawing-compare.selectors';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';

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

  describe('getManualAlignmentInProgress ()', () => {
    it('should return the current manualAlignmentInProgress  state', () => {
      state.drawingCompare.manualAlignmentInProgress = true;

      const result = DrawingCompareSelectors.getManualAlignmentInProgress(state);

      expect(result).toEqual(true);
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

  describe('getDrawingCompareConfig()', () => {
    it('should return the current drawingCompareConfig state', () => {
      const drawingCompareConfig: DrawingCompareConfig = {
        originalDrawing: { id: 'drawing1' } as Drawing,
        revisedDrawing: { id: 'drawing2' } as Drawing,
        realignMode: true,
      };
      const drawingCompareConfig2: DrawingCompareConfig = {
        originalDrawing: { id: 'drawing3' } as Drawing,
        revisedDrawing: { id: 'drawing4' } as Drawing,
        realignMode: false,
      };

      state.drawingCompare.drawingCompareConfig = drawingCompareConfig;
      const result = DrawingCompareSelectors.getDrawingCompareConfig(state);
      expect(result).toEqual(drawingCompareConfig);

      const state2 = {
        drawingCompare: {
          ...initialDrawingCompareState,
          drawingCompareConfig: drawingCompareConfig2,
        },
      };

      const result2 = DrawingCompareSelectors.getDrawingCompareConfig(state2);
      expect(result2).toEqual(drawingCompareConfig2);
    });
  });

  describe('getRealignDrawingOverlay()', () => {
    it('should return the current realignDrawingOverlay state', () => {
      const realignDrawingOverlay = { id: 'overlay1' } as DrawingOverlay;
      const realignDrawingOverlay2 = { id: 'overlay2' } as DrawingOverlay;
      state.drawingCompare.realignDrawingOverlay = realignDrawingOverlay;
      const result = DrawingCompareSelectors.getRealignDrawingOverlay(state);
      expect(result).toEqual(realignDrawingOverlay);

      const state2 = {
        drawingCompare: {
          ...initialDrawingCompareState,
          realignDrawingOverlay: realignDrawingOverlay2,
        },
      };

      const result2 = DrawingCompareSelectors.getRealignDrawingOverlay(state2);
      expect(result2).toEqual(realignDrawingOverlay2);
    });
  });

  describe('getDrawingCompareMatrix()', () => {
    it('should return null when no matrix is set', () => {
      const result = DrawingCompareSelectors.getDrawingCompareMatrix(state);
      expect(result).toBeNull();
    });

    it('should return the current drawing compare matrix', () => {
      const matrix = { a: 1, b: 0, c: 0, d: 1, tx: 5, ty: 10 };
      state.drawingCompare.currentDrawingCompareMatrix = matrix;

      const result = DrawingCompareSelectors.getDrawingCompareMatrix(state);

      expect(result).toEqual(matrix);
    });
  });

  describe('getIsAutoAlignComplete()', () => {
    it('should return false by default', () => {
      const result = DrawingCompareSelectors.getIsAutoAlignComplete(state);
      expect(result).toBe(false);
    });

    it('should return true when auto align is complete', () => {
      state.drawingCompare.isAutoAlignComplete = true;

      const result = DrawingCompareSelectors.getIsAutoAlignComplete(state);

      expect(result).toBe(true);
    });
  });

  describe('getIsDrawingAlignError()', () => {
    it('should return false by default', () => {
      const result = DrawingCompareSelectors.getIsDrawingAlignError(state);
      expect(result).toBe(false);
    });

    it('should return true when there is an alignment error', () => {
      state.drawingCompare.isDrawingAlignError = true;

      const result = DrawingCompareSelectors.getIsDrawingAlignError(state);

      expect(result).toBe(true);
    });
  });

  describe('getDrawingComparePanelVisible()', () => {
    it('should return false by default', () => {
      const result = DrawingCompareSelectors.getDrawingComparePanelVisible(state);
      expect(result).toBe(false);
    });
  });

  describe('getActiveOverlay()', () => {
    it('should return null by default', () => {
      const result = DrawingCompareSelectors.getActiveOverlay(state);
      expect(result).toBeNull();
    });

    it('should return the current active overlay', () => {
      const activeOverlay = { id: 'overlay1' } as DrawingOverlay;
      state.drawingCompare.activeOverlay = activeOverlay;
      const result = DrawingCompareSelectors.getActiveOverlay(state);
      expect(result).toEqual(activeOverlay);
    });
  });
});
