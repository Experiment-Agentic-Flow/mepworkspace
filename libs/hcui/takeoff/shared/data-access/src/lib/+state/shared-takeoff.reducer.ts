import { createReducer, on } from '@ngrx/store';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import {
  //takeoffContentSelected,
  takeoffDetailsLoaded,
  startTakeoff,
  takeoffCountCleared,
  takeoffLengthCleared,
  measureTypeSelected,
  takeoffPanelClosed,
  takeoffCountUpdated,
  takeoffLengthUpdated,
  cancelTakeoff,
} from './shared-takeoff.actions';
import { Guid } from 'guid-typescript';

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
  // on(takeoffContentSelected, (state, action) => ({
  //   ...state,
  //   activeTakeoff: {
  //     catalog: action.catalog,
  //     description: action.description,
  //     itemId: action.itemId,
  //   },
  //   isTakeoffPanelOpen: true,
  // })),
  on(takeoffDetailsLoaded, (state, action) => ({
    ...state,
    activeTakeoff: { ...state.activeTakeoff, ...action.takeoff },
  })),
  on(takeoffPanelClosed, cancelTakeoff, (state) => ({
    ...state,
    activeTakeoff: undefined,
    isTakeoffQuantityReadOnly: false,
    isTakeoffPanelOpen: false,
  })),
  on(startTakeoff, (state, action) => ({
    ...state,
    activeTakeoff: {
      description: action.description,
      itemId: action.itemId,
      count: null,
      length: null,
      measureType: action.measureType,
      catalog: action.catalog,
      description: action.description,
      itemType: action.itemType,
      id: Guid.create().toString(),
      itemId: action.itemId,
      manufacturer: action.manufacturer,
    },
    isTakeoffPanelOpen: true,
  })),
  on(takeoffCountCleared, (state) => ({
    ...state,
    activeTakeoff: { ...state.activeTakeoff, count: null },
    isTakeoffQuantityReadOnly: false,
  })),
  on(takeoffLengthCleared, (state) => ({
    ...state,
    activeTakeoff: { ...state.activeTakeoff, length: null },
    isTakeoffQuantityReadOnly: false,
  })),
  on(takeoffCountUpdated, (state, action) => ({
    ...state,
    activeTakeoff: { ...state.activeTakeoff, count: action.count },
  })),
  on(takeoffLengthUpdated, (state, action) => ({
    ...state,
    activeTakeoff: { ...state.activeTakeoff, length: action.length },
  })),
  on(measureTypeSelected, (state, action) => {
    return {
      ...state,
      activeTakeoff: {
        ...state.activeTakeoff,
        measureType: action.measureType,
        count: null,
        length: null,
      },
      isTakeoffQuantityReadOnly: false,
    };
  })
);
