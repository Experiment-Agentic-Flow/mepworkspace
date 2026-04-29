import { Action } from '@ngrx/store';
import { SplitWindowBroadcastActions as SplitWindowDrawingBroadcastActions } from '../split-window-drawing-broadcast.actions';
import { initialState, splitWindowTakeoffReducer } from './split-window-takeoff.reducer';

describe('SplitWindowTakeoffReducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const state = splitWindowTakeoffReducer(undefined, action);

    expect(state).toBe(initialState);
  });

  it('should set scaleChangeInProgress to true on broadcastScaleChangeInProgress action', () => {
    const state = splitWindowTakeoffReducer(
      initialState,
      SplitWindowDrawingBroadcastActions.broadcastScaleChangeInProgress({
        newScale: { id: 'scale-id' } as any,
        drawing: { id: 'drawing-id' } as any,
        scaleMultiplierRatio: 1.2,
      })
    );

    expect(state.scaleChangeInProgress).toBe(true);
  });

  it('should set scaleChangeInProgress to false on broadcastScaleChangeSuccess action', () => {
    const state = splitWindowTakeoffReducer(
      { ...initialState, scaleChangeInProgress: true },
      SplitWindowDrawingBroadcastActions.broadcastScaleChangeSuccess({
        drawingId: 'drawing-id',
        newScale: { id: 'scale-id' } as any,
      })
    );

    expect(state.scaleChangeInProgress).toBe(false);
  });

  it('should set scaleChangeInProgress to false on broadcastScaleChangeFailed action', () => {
    const state = splitWindowTakeoffReducer(
      { ...initialState, scaleChangeInProgress: true },
      SplitWindowDrawingBroadcastActions.broadcastScaleChangeFailed({
        drawingId: 'drawing-id',
      })
    );

    expect(state.scaleChangeInProgress).toBe(false);
  });
});
