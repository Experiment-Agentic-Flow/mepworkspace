import * as DrawingCompareActions from './drawing-compare.actions';
import { DrawingCompareState, drawingCompareReducer, initialDrawingCompareState } from './drawing-compare.reducer';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareContextType } from '@hcworkspace/shared/estimating/drawing-compare/model';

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
        originalDrawing: {id: 'drawing1'} as Drawing,
        revisedDrawing: {id: 'drawing2'} as Drawing,
        realignMode: true
      }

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
      const realignDrawingOverlay = {id: 'overlay1'} as DrawingOverlay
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

  describe('manualAlignStep1', () => {
    it('should set active context to manual align to step 1', () => {
      const action = DrawingCompareActions.manualAlignStep1();

      const result = drawingCompareReducer(undefined, action);

      expect(result.activeContext).toEqual({ type: DrawingCompareContextType.AlignmentManualStep1 });
    });
  });

  describe('manualAlignStep2', () => {
    it('should set active context to manual align to step 2', () => {
      const action = DrawingCompareActions.manualAlignStep2();

      const result = drawingCompareReducer(undefined, action);

      expect(result.activeContext).toEqual({ type: DrawingCompareContextType.AlignmentManualStep2 });
    });
  });

   describe('startManualAlignment', () => {
    it('should set manualAlignmentInProgress to true', () => {
      const action = DrawingCompareActions.startManualAlignment();

      const result = drawingCompareReducer({
        ...initialDrawingCompareState,
        manualAlignmentInProgress: false
      }, action);

      expect(result.manualAlignmentInProgress).toEqual(true);
    });
  });

  describe('cancelManualAlignment', () => {
    it('should set manualAlignmentInProgress to false', () => {
      const action = DrawingCompareActions.cancelManualAlignment();

      const result = drawingCompareReducer({
        ...initialDrawingCompareState,
        manualAlignmentInProgress: true
      }, action);

      expect(result.manualAlignmentInProgress).toEqual(false);
    });
  });

  describe('closeContext', () => {
    it('should set active context to none and manualAlignmentInProgress to false', () => {
      const action = DrawingCompareActions.closeContext();

      const result = drawingCompareReducer({
        ...initialDrawingCompareState,
        activeContext: { type: DrawingCompareContextType.AlignmentManualStep1 },
        manualAlignmentInProgress: true
      }, action);

      expect(result.activeContext).toEqual({ type: DrawingCompareContextType.None });
      expect(result.manualAlignmentInProgress).toBe(false);
    });
  });
});
