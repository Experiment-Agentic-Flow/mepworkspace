import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as SplitWindowDrawingBroadcastActions from './split-window-drawing-broadcast.actions';
import * as SplitWindowDrawingActions from './split-window-drawing.actions';

export const SPLIT_WINDOW_DRAWING_FEATURE_KEY = 'splitWindowDrawing';

export interface WindowDrawingState {
  isWindowDrawingDetached: boolean;
  activeTakeoff: {
    estimateLineItemId: string;
    measureType: ItemMeasureType;
    itemDescription: string;
    isAssembly: boolean;
    mode: TakeoffMode;
    isTwoStageCommit?: boolean;
  };
}

export interface WindowDrawingPartialState {
  readonly [SPLIT_WINDOW_DRAWING_FEATURE_KEY]: WindowDrawingState;
}

export const initialState: WindowDrawingState = {
  isWindowDrawingDetached: false,
  activeTakeoff: null,
};

const reducer = createReducer(
  initialState,
  on(
    SplitWindowDrawingActions.splitWindowDrawing,
    SplitWindowDrawingActions.setIsWindowDrawingDetached,
    (state) => ({
      ...state,
      isWindowDrawingDetached: true,
    })
  ),
  on(
    SplitWindowDrawingActions.combineWindowDrawing,
    SplitWindowDrawingBroadcastActions.broadcastCombineWindowDrawing,
    (state) => ({
      ...state,
      isWindowDrawingDetached: false,
    })
  ),
  on(SplitWindowDrawingBroadcastActions.broadcastSetActiveTakeoff, (state, action) => ({
    ...state,
    activeTakeoff: action.payload,
  })),
  on(SplitWindowDrawingBroadcastActions.broadcastChangeMeasureType, (state, action) => ({
    ...state,
    activeTakeoff: { ...state.activeTakeoff, measureType: action.payload.measureType },
  }))
);

export function windowDrawingReducer(state: WindowDrawingState | undefined, action: Action) {
  return reducer(state, action);
}
