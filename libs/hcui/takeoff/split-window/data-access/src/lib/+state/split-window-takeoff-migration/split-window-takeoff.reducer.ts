import { createReducer, on } from '@ngrx/store';
import { SplitWindowBroadcastActions as SplitWindowDrawingBroadcastActions } from '../split-window-drawing-broadcast.actions';

export const SPLIT_WINDOW_TAKEOFF_FEATURE_KEY = 'splitWindowTakeoff';

export interface SplitWindowTakeoffState {
  scaleChangeInProgress: boolean;
  updateTakeoffInProgress: boolean;
}
export interface SplitWindowTakeoffPartialState {
  readonly [SPLIT_WINDOW_TAKEOFF_FEATURE_KEY]: SplitWindowTakeoffState;
}

export const initialState: SplitWindowTakeoffState = {
  scaleChangeInProgress: false,
  updateTakeoffInProgress: false,
};

export const splitWindowTakeoffReducer = createReducer(
  initialState,
  on(SplitWindowDrawingBroadcastActions.broadcastScaleChangeInProgress, (state) => ({
    ...state,
    scaleChangeInProgress: true,
  })),
  on(
    SplitWindowDrawingBroadcastActions.broadcastScaleChangeSuccess,
    SplitWindowDrawingBroadcastActions.broadcastScaleChangeFailed,
    (state) => ({
      ...state,
      scaleChangeInProgress: false,
    })
  ),
  on(SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffInProgress, (state) => ({
    ...state,
    updateTakeoffInProgress: true,
  })),
  on(
    SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffSuccess,
    SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffFailed,
    (state) => ({
      ...state,
      updateTakeoffInProgress: false,
    })
  )
);
