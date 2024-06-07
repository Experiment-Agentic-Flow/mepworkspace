import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as SplitPrimaryDrawingBroadcastActions from './split-primary-drawing-broadcast.actions';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';

export const SPLIT_PRIMARY_DRAWING_FEATURE_KEY = 'splitPrimaryDrawing';

export interface PrimaryDrawingState {
  isPrimaryDrawingDetached: boolean;
  activeTakeoff: {
    estimateLineItemId: string;
    measureType: ItemMeasureType;
    itemDescription: string;
    isAssembly: boolean;
    mode: TakeoffMode;
  };
}

export interface PrimaryDrawingPartialState {
  readonly [SPLIT_PRIMARY_DRAWING_FEATURE_KEY]: PrimaryDrawingState;
}

export const initialState: PrimaryDrawingState = {
  isPrimaryDrawingDetached: false,
  activeTakeoff: null,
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
    SplitPrimaryDrawingBroadcastActions.broadcastCombinePrimaryDrawing,
    (state) => ({
      ...state,
      isPrimaryDrawingDetached: false,
    })
  ),
  on(SplitPrimaryDrawingBroadcastActions.broadcastSetActiveTakeoff, (state, action) => ({
    ...state,
    activeTakeoff: action.payload,
  })),
  on(SplitPrimaryDrawingBroadcastActions.broadcastChangeMeasureType, (state, action) => ({
    ...state,
    activeTakeoff: { ...state.activeTakeoff, measureType: action.payload.measureType },
  }))
);

export function primaryDrawingReducer(state: PrimaryDrawingState | undefined, action: Action) {
  return reducer(state, action);
}
