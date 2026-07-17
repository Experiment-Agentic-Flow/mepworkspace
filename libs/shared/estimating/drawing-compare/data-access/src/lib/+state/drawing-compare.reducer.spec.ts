import * as DrawingCompareActions from './drawing-compare.actions';
import { DrawingCompareState, drawingCompareReducer, initialDrawingCompareState } from './drawing-compare.reducer';
import { Drawing, DrawingOverlay, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';

describe('DrawingCompare Reducer', () => {
  it('should return the previous state', () => {
    const action = {} as any;
    const result = drawingCompareReducer(undefined, action);

    expect(result).toBe(initialDrawingCompareState);
  });

  it('should set showNewVersionOverlay in state when toggleNewVersionOverlay is executed', () => {
    const action = DrawingCompareActions.toggleNewVersionOverlay({ value: true });
    const result: DrawingCompareState = drawingCompareReducer(undefined, action);

    expect(result).toBeDefined();
    expect(result.showNewVersionOverlay).toEqual(true);
  });

  it('should set showNewVersionToast in state when toggleNewVersionToast is executed', () => {
    const action = DrawingCompareActions.toggleNewVersionToast({ value: true });
    const result: DrawingCompareState = drawingCompareReducer(undefined, action);

    expect(result).toBeDefined();
    expect(result.showNewVersionToast).toEqual(true);
  });

  describe('setDrawingCompareMode', () => {
    it('should set drawingCompareMode', () => {
      const action = DrawingCompareActions.setDrawingCompareMode({
        isActive: true,
      });

      const result = drawingCompareReducer(undefined, action);

      expect(result.drawingCompareMode).toBe(true);
    });
  });

  describe('drawingCompareActivated', () => {
    it('should set drawingCompareConfig', () => {
      const drawingCompareConfig: DrawingCompareConfig = {
        originalDrawing: { id: 'drawing1' } as Drawing,
        revisedDrawing: { id: 'drawing2' } as Drawing,
        realignMode: true,
      };

      const action = DrawingCompareActions.drawingCompareActivated({
        drawingCompareConfig: drawingCompareConfig,
      });

      const result = drawingCompareReducer(undefined, action);

      expect(result.drawingCompareConfig).toBe(drawingCompareConfig);
    });
  });

  describe('drawingCompareDeactivated', () => {
    it('should set drawingCompareConfig to null', () => {
      const action = DrawingCompareActions.drawingCompareDeactivated();

      const result = drawingCompareReducer(undefined, action);

      expect(result.drawingCompareConfig).toBe(null);
    });
  });

  describe('realignDrawingActivated', () => {
    it('should set realignDrawingOverlay', () => {
      const realignDrawingOverlay = { id: 'overlay1' } as DrawingOverlay;
      const action = DrawingCompareActions.realignDrawingActivated({
        realignDrawingOverlay: realignDrawingOverlay,
      });

      const result = drawingCompareReducer(undefined, action);

      expect(result.realignDrawingOverlay).toBe(realignDrawingOverlay);
    });
  });

  describe('realignDrawingDeactivated', () => {
    it('should set realignDrawingOverlay to be null', () => {
      const action = DrawingCompareActions.realignDrawingDeactivated();

      const result = drawingCompareReducer(undefined, action);

      expect(result.realignDrawingOverlay).toBe(null);
    });
  });

  describe('startManualAlignment', () => {
    it('should set manualAlignmentInProgress to true', () => {
      const action = DrawingCompareActions.startManualAlignment();

      const result = drawingCompareReducer(
        {
          ...initialDrawingCompareState,
          manualAlignmentInProgress: false,
        },
        action
      );

      expect(result.manualAlignmentInProgress).toEqual(true);
    });
  });

  describe('cancelManualAlignment', () => {
    it('should set manualAlignmentInProgress to false', () => {
      const action = DrawingCompareActions.cancelManualAlignment();

      const result = drawingCompareReducer(
        {
          ...initialDrawingCompareState,
          manualAlignmentInProgress: true,
        },
        action
      );

      expect(result.manualAlignmentInProgress).toEqual(false);
    });
  });

  describe('manuallyAlignDrawingsSuccess', () => {
    it('should set currentDrawingCompareMatrix from matrix array and clear isDrawingAlignError', () => {
      const matrix = [2, 3, 10, 4, 5, 20] as unknown as [];
      const action = DrawingCompareActions.manuallyAlignDrawingsSuccess({ matrix });

      const result = drawingCompareReducer(
        {
          ...initialDrawingCompareState,
          isDrawingAlignError: true,
        },
        action
      );

      // [a, b, tx, c, d, ty]
      expect(result.currentDrawingCompareMatrix).toEqual({ a: 2, b: 3, tx: 10, c: 4, d: 5, ty: 20 });
      expect(result.isDrawingAlignError).toBe(false);
    });
  });

  describe('manuallyAlignDrawingsError', () => {
    it('should set currentDrawingCompareMatrix to empty object and set isDrawingAlignError to true', () => {
      const action = DrawingCompareActions.manuallyAlignDrawingsError();

      const result = drawingCompareReducer(initialDrawingCompareState, action);

      expect(result.currentDrawingCompareMatrix).toEqual({});
      expect(result.isDrawingAlignError).toBe(true);
    });
  });

  describe('automaticallyAlignDrawingsSuccess', () => {
    it('should set currentDrawingCompareMatrix (with swapped b/c), isAutoAlignComplete to true and clear isDrawingAlignError', () => {
      const matrix = [2, 3, 10, 4, 5, 20] as unknown as [];
      const action = DrawingCompareActions.automaticallyAlignDrawingsSuccess({ matrix });

      const result = drawingCompareReducer(
        {
          ...initialDrawingCompareState,
          isDrawingAlignError: true,
          isAutoAlignComplete: false,
        },
        action
      );

      // [a, b, tx, c, d, ty] → stored as { a, b: c, c: b, d, tx, ty }
      expect(result.currentDrawingCompareMatrix).toEqual({ a: 2, b: 4, c: 3, d: 5, tx: 10, ty: 20 });
      expect(result.isAutoAlignComplete).toBe(true);
      expect(result.isDrawingAlignError).toBe(false);
    });
  });

  describe('automaticallyAlignDrawingsError', () => {
    it('should set currentDrawingCompareMatrix to empty object and set isDrawingAlignError to true', () => {
      const action = DrawingCompareActions.automaticallyAlignDrawingsError();

      const result = drawingCompareReducer(initialDrawingCompareState, action);

      expect(result.currentDrawingCompareMatrix).toEqual({});
      expect(result.isDrawingAlignError).toBe(true);
    });
  });

  describe('manualAlignComplete', () => {
    it('should set currentDrawingCompareMatrix, isAutoAlignComplete to true, isDrawingAlignError to false, and manualAlignmentInProgress to false', () => {
      const matrix = [1, 0, 5, 0, 1, 10] as unknown as TransformMatrix;
      const action = DrawingCompareActions.manualAlignComplete({ matrix });

      const result = drawingCompareReducer(
        {
          ...initialDrawingCompareState,
          manualAlignmentInProgress: true,
          isAutoAlignComplete: false,
          isDrawingAlignError: true,
        },
        action
      );

      expect(result.currentDrawingCompareMatrix).toBe(matrix);
      expect(result.isAutoAlignComplete).toBe(true);
      expect(result.isDrawingAlignError).toBe(false);
      expect(result.manualAlignmentInProgress).toBe(false);
    });
  });

  describe('resetDrawingCompareMatrix', () => {
    it('should reset matrix, isAutoAlignComplete, and isDrawingAlignError to initial values', () => {
      const action = DrawingCompareActions.resetDrawingCompareMatrix();

      const result = drawingCompareReducer(
        {
          ...initialDrawingCompareState,
          currentDrawingCompareMatrix: { a: 1, b: 0, c: 0, d: 1, tx: 5, ty: 10 },
          isAutoAlignComplete: true,
          isDrawingAlignError: true,
        },
        action
      );

      expect(result.currentDrawingCompareMatrix).toBe(null);
      expect(result.isAutoAlignComplete).toBe(false);
      expect(result.isDrawingAlignError).toBe(false);
    });
  });

  describe('setDrawingComparePanelVisible', () => {
    it('should set drawingComparePanelVisible to true', () => {
      const action = DrawingCompareActions.setDrawingComparePanelVisible({ visible: true });
      const result = drawingCompareReducer(
        {
          ...initialDrawingCompareState,
          drawingComparePanelVisible: false,
        },
        action
      );

      expect(result.drawingComparePanelVisible).toBe(true);
    });
    it('should set drawingComparePanelVisible to false', () => {
      const action = DrawingCompareActions.setDrawingComparePanelVisible({ visible: false });
      const result = drawingCompareReducer(
        {
          ...initialDrawingCompareState,
          drawingComparePanelVisible: true,
        },
        action
      );

      expect(result.drawingComparePanelVisible).toBe(false);
    });
  });

  describe('setActiveOverlay', () => {
    it('should set activeOverlay', () => {
      const overlay = { id: 'overlay1' } as DrawingOverlay;
      const action = DrawingCompareActions.setActiveOverlay({ overlay });
      const result = drawingCompareReducer(
        {
          ...initialDrawingCompareState,
          activeOverlay: null,
        },
        action
      );
      expect(result.activeOverlay).toBe(overlay);
    });
  });
});
