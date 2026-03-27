import { initialDrawingCompareState } from './drawing-compare.reducer';
import * as DrawingCompareSelectors from './drawing-compare.selectors';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingCompareContextType } from '@hcworkspace/shared/estimating/drawing-compare/model';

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
        originalDrawing: {id: 'drawing1'} as Drawing,
        revisedDrawing: {id: 'drawing2'} as Drawing,
        realignMode: true
      }
      const drawingCompareConfig2: DrawingCompareConfig = {
        originalDrawing: {id: 'drawing3'} as Drawing,
        revisedDrawing: {id: 'drawing4'} as Drawing,
        realignMode: false
      }

      state.drawingCompare.drawingCompareConfig = drawingCompareConfig;
      const result = DrawingCompareSelectors.getDrawingCompareConfig(state);
      expect(result).toEqual(drawingCompareConfig);

      const state2 = {
        drawingCompare: {
          ...initialDrawingCompareState,
          drawingCompareConfig: drawingCompareConfig2
        },
      };

      const result2 = DrawingCompareSelectors.getDrawingCompareConfig(state2);
      expect(result2).toEqual(drawingCompareConfig2);
    });
  });

  describe('getRealignDrawingOverlay()', () => {
    it('should return the current realignDrawingOverlay state', () => {
      const realignDrawingOverlay = {id: 'overlay1'} as DrawingOverlay;
      const realignDrawingOverlay2 = {id: 'overlay2'} as DrawingOverlay;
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

  describe('getActiveContext()', () => {
    it('should return the current getActiveContext state', () => {
      const result = DrawingCompareSelectors.getActiveContext(state);
      expect(result).toEqual({ type: DrawingCompareContextType.None });

      const state2 = {
        drawingCompare: {
          ...initialDrawingCompareState,
          activeContext: { type: DrawingCompareContextType.AlignmentManualStep1 },
        },
      };

      const result2 = DrawingCompareSelectors.getActiveContext(state2);
      expect(result2).toEqual({ type: DrawingCompareContextType.AlignmentManualStep1 });
    });
  });
});
