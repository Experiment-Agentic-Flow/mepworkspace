import * as DrawingCompareActions from './drawing-compare.actions';
import { DrawingCompareState, drawingCompareReducer, initialDrawingCompareState } from './drawing-compare.reducer';

describe('DrawingCompare Reducer', () => {
  it('should return the previous state', () => {
    const action = {} as any;
    const result = drawingCompareReducer(undefined, action);

    expect(result).toBe(initialDrawingCompareState);
  });

  it('should set showDrawingComparePanel in state when toggleDrawingCompareSidePanel is executed', () => {
    const action = DrawingCompareActions.toggleDrawingCompareSidePanel({ value: true });
    const result: DrawingCompareState = drawingCompareReducer(undefined, action);

    expect(result).toBeDefined();
    expect(result.showDrawingComparePanel).toEqual(true);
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
});
