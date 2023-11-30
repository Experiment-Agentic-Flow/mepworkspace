import { Action, createReducer, on } from '@ngrx/store';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';
import * as SplitPrimaryDrawingBroadcastedActions from './split-primary-drawing-broadcasted.actions';

export const SPLIT_PRIMARY_DRAWING_FEATURE_KEY = 'splitPrimaryDrawing';

export interface PrimaryDrawingState {
  isPrimaryDrawingDetached: boolean;
  selectedLineItemToBeLinked: { id: string; description: string };
}

export interface PrimaryDrawingPartialState {
  readonly [SPLIT_PRIMARY_DRAWING_FEATURE_KEY]: PrimaryDrawingState;
}

export const initialState: PrimaryDrawingState = {
  isPrimaryDrawingDetached: false,
  selectedLineItemToBeLinked: undefined,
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
    SplitPrimaryDrawingBroadcastedActions.broadcastedCombinePrimaryDrawing,
    (state) => ({
      ...state,
      isPrimaryDrawingDetached: false,
    })
  ),
  on(SplitPrimaryDrawingBroadcastedActions.broadcastedShowSnackbarToLinkAnnotation, (state, action) => ({
    ...state,
    selectedLineItemToBeLinked: {
      id: action.payload.selectedLineItemId,
      description: action.payload.itemDescription,
    },
  })),
  on(SplitPrimaryDrawingActions.linkLineItemAnnotationCompleted, (state) => ({
    ...state,
    selectedLineItemToBeLinked: undefined,
  }))
);

export function primaryDrawingReducer(state: PrimaryDrawingState | undefined, action: Action) {
  return reducer(state, action);
}
