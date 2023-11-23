import { Action, createReducer, on } from '@ngrx/store';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';
import * as BroadcastedSplitPrimaryDrawingActions from './split-primary-drawing-broadcasted.actions';

export const SPLIT_PRIMARY_DRAWING_FEATURE_KEY = 'splitPrimaryDrawing';

export interface PrimaryDrawingState {
  isPrimaryDrawingDetached: boolean;
  isLinkingInProgress: boolean;
}

export interface PrimaryDrawingPartialState {
  readonly [SPLIT_PRIMARY_DRAWING_FEATURE_KEY]: PrimaryDrawingState;
}

export const initialState: PrimaryDrawingState = {
  isPrimaryDrawingDetached: false,
  isLinkingInProgress: false,
};

const reducer = createReducer(
  initialState,
  on(
    SplitPrimaryDrawingActions.splitPrimaryDrawing,
    SplitPrimaryDrawingActions.setIsPrimaryDrawingDetached,
    (state) => ({
      ...state,
      isPrimaryDrawingDetached: true,
    })
  ),
  on(
    SplitPrimaryDrawingActions.combinePrimaryDrawing,
    BroadcastedSplitPrimaryDrawingActions.broadcastedCombinePrimaryDrawing,
    (state) => ({
      ...state,
      isPrimaryDrawingDetached: false,
    })
  ),
  on(BroadcastedSplitPrimaryDrawingActions.broadcastedShowSnackbarForLinkAnnotation, (state) => ({
    ...state,
    isLinkingInProgress: true,
  }))
);

export function primaryDrawingReducer(state: PrimaryDrawingState | undefined, action: Action) {
  return reducer(state, action);
}
