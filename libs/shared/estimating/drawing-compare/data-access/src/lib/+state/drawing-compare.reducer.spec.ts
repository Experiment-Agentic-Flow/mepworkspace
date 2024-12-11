import { DrawingCompareContextType } from '@hcworkspace/shared/estimating/drawing-compare/model';
import * as DrawingCompareActions from './drawing-compare.actions';
import { DrawingCompareState, drawingCompareReducer, initialDrawingCompareState } from './drawing-compare.reducer';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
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
    it('should set drawingCompareMode and context type to setup', () => {
      const action = DrawingCompareActions.setDrawingCompareMode({
        isActive: true,
      });

      const result = drawingCompareReducer(undefined, action);

      expect(result.drawingCompareMode).toBe(true);
      expect(result.activeContext).toEqual({ type: DrawingCompareContextType.Setup });
    });

    it('should set drawingCompareMode and context type to none', () => {
      const action = DrawingCompareActions.setDrawingCompareMode({
        isActive: false,
      });

      const result = drawingCompareReducer(undefined, action);

      expect(result.drawingCompareMode).toBe(false);
      expect(result.activeContext).toEqual({ type: DrawingCompareContextType.None });
    });
  });

  describe('setDrawingCompareAlignmentMode', () => {
    it('should set activeContext', () => {
      const action = DrawingCompareActions.setDrawingCompareAlignmentMode({
        drawingCompareContextType: DrawingCompareContextType.Setup,
      });

      const result = drawingCompareReducer(undefined, action);

      expect(result.activeContext).toEqual({ type: DrawingCompareContextType.Setup });
    });
  });

  describe('setDrawingCompareConfig', () => {
    it('should set drawingCompareConfig', () => {
      const drawingCompareConfig: DrawingCompareConfig = {
        originalDrawing: {id: 'drawing1'} as Drawing,
        revisedDrawing: {id: 'drawing2'} as Drawing,
        realignMode: true
      }

      const action = DrawingCompareActions.setDrawingCompareConfig({
        drawingCompareConfig: drawingCompareConfig,
      });

      const result = drawingCompareReducer(undefined, action);

      expect(result.drawingCompareConfig).toBe(drawingCompareConfig);
    });
  });

  describe('setRealignDrawingOverlay', () => {
    it('should set realignDrawingOverlay', () => {
      const realignDrawingOverlay = {id: 'overlay1'} as DrawingOverlay
      const action = DrawingCompareActions.setRealignDrawingOverlay({
        realignDrawingOverlay: realignDrawingOverlay,
      });

      const result = drawingCompareReducer(undefined, action);

      expect(result.realignDrawingOverlay).toBe(realignDrawingOverlay);
    });
  });
});
