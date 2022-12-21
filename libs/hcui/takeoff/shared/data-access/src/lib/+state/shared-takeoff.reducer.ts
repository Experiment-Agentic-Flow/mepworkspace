import { createReducer, on } from '@ngrx/store';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import {
  takeoffDetailsLoaded,
  cancelTakeoff,
  startTakeoff,
  updateTakeoffCount,
  updateTakeoffLength,
  takeoffCountCleared,
  takeoffLengthCleared,
  measureTypeSelected,
  takeoffPanelClosed,
  takeoffCountUpdated,
  takeoffLengthUpdated,
  endTakeoff,
} from './shared-takeoff.actions';

export const SHARED_TAKEOFF_FEATURE_KEY = 'sharedTakeoff';

export interface SharedTakeoffState {
  activeTakeoff: ActiveTakeoff | undefined;
  isTakeoffQuantityReadOnly: boolean;
  isTakeoffPanelOpen: boolean;
}

export const initialState: SharedTakeoffState = {
  activeTakeoff: undefined,
  isTakeoffQuantityReadOnly: false,
  isTakeoffPanelOpen: false,
};

export interface SharedTakeoffPartialState {
  readonly [SHARED_TAKEOFF_FEATURE_KEY]: SharedTakeoffState;
}

export const sharedTakeoffReducer = createReducer(
  initialState,
  on(takeoffDetailsLoaded, (state, action) => ({
    ...state,
    activeTakeoff: { ...state.activeTakeoff, ...action.takeoff },
  })),
  on(takeoffPanelClosed, cancelTakeoff, endTakeoff, (state) => ({
    ...state,
    activeTakeoff: undefined,
    isTakeoffQuantityReadOnly: false,
    isTakeoffPanelOpen: false,
  })),
  on(startTakeoff, (state, action) => ({
    ...state,
    activeTakeoff: {
      count: null,
      length: null,
      measureType: action.measureType,
    },
    isTakeoffPanelOpen: true,
  })),
  on(updateTakeoffCount, (state, action) => ({
    ...state,
    isTakeoffQuantityReadOnly: !!state.activeTakeoff,
    activeTakeoff: state.activeTakeoff ? { ...state.activeTakeoff, count: action.count } : state.activeTakeoff,
  })),
  on(updateTakeoffLength, (state, action) => ({
    ...state,
    isTakeoffQuantityReadOnly: !!state.activeTakeoff,
    activeTakeoff: state.activeTakeoff ? { ...state.activeTakeoff, length: action.length } : state.activeTakeoff,
  })),
  on(takeoffCountCleared, (state) => ({
    ...state,
    activeTakeoff: state.activeTakeoff ? { ...state.activeTakeoff, count: null } : state.activeTakeoff,
    isTakeoffQuantityReadOnly: false,
  })),
  on(takeoffLengthCleared, (state) => ({
    ...state,
    activeTakeoff: state.activeTakeoff ? { ...state.activeTakeoff, length: null } : state.activeTakeoff,
    isTakeoffQuantityReadOnly: false,
  })),
  on(takeoffCountUpdated, (state, action) => ({
    ...state,
    activeTakeoff: state.activeTakeoff ? { ...state.activeTakeoff, count: action.count } : state.activeTakeoff,
  })),
  on(takeoffLengthUpdated, (state, action) => ({
    ...state,
    activeTakeoff: state.activeTakeoff ? { ...state.activeTakeoff, length: action.length } : state.activeTakeoff,
  })),
  on(measureTypeSelected, (state, action) => {
    return {
      ...state,
      activeTakeoff: state.activeTakeoff
        ? {
            ...state.activeTakeoff,
            measureType: action.measureType,
            count: null,
            length: null,
          }
        : state.activeTakeoff,
      isTakeoffQuantityReadOnly: false,
    };
  })
);
