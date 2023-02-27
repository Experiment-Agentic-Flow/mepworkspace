import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Action, ActionReducer, createReducer, INIT, on } from '@ngrx/store';
import { Guid } from 'guid-typescript';
import {
  contentSelected,
  measureTypeSelected,
  updateTakeoffCount,
  updateTakeoffLength,
  takeoffCountCleared,
  takeoffCountUpdated,
  takeoffDetailsLoaded,
  takeoffLengthCleared,
  takeoffLengthUpdated,
  takeoffPanelCancelled,
  takeoffPanelClosed,
  takeoffPanelDestroyed,
} from './shared-takeoff.actions';

export const SHARED_TAKEOFF_FEATURE_KEY = 'sharedTakeoff';

export interface SharedTakeoffState {
  activeTakeoff: ActiveTakeoff | undefined;
  isTakeoffMeasureTypeReadOnly: boolean;
  isTakeoffPanelOpen: boolean;
  isLoaded: boolean;
}

export const initialState: SharedTakeoffState = {
  activeTakeoff: undefined,
  isTakeoffMeasureTypeReadOnly: false,
  isTakeoffPanelOpen: false,
  isLoaded: false,
};

export interface SharedTakeoffPartialState {
  readonly [SHARED_TAKEOFF_FEATURE_KEY]: SharedTakeoffState;
}

export const sharedTakeoffReducer = createReducer(
  initialState,
  on(takeoffDetailsLoaded, (state, action) => ({
    ...state,
    activeTakeoff: { ...state.activeTakeoff, ...action.takeoff },
    isTakeoffMeasureTypeReadOnly: false,
    isLoaded: true,
  })),
  on(takeoffPanelCancelled, takeoffPanelClosed, (state) => ({
    ...state,
    activeTakeoff: undefined,
    isTakeoffMeasureTypeReadOnly: false,
    isTakeoffPanelOpen: false,
    isLoaded: false,
  })),
  on(contentSelected, (state, action) => ({
    ...state,
    activeTakeoff: {
      count: null,
      length: null,
      measureType: undefined,
      catalog: action.catalog,
      description: undefined,
      itemType: undefined,
      id: Guid.create().toString(),
      itemId: action.itemId,
      manufacturer: undefined,
      catalogNumber: undefined,
    },
    isTakeoffPanelOpen: true,
    isLoaded: false,
  })),
  on(takeoffCountCleared, (state) => ({
    ...state,
    activeTakeoff: { ...state.activeTakeoff, count: null },
    isTakeoffMeasureTypeReadOnly: false,
  })),
  on(takeoffLengthCleared, (state) => ({
    ...state,
    activeTakeoff: { ...state.activeTakeoff, length: null },
    isTakeoffMeasureTypeReadOnly: false,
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
    };
  }),

  // Count/length updated by graphical takeoff
  on(updateTakeoffCount, (state) => ({
    ...state,
    isTakeoffMeasureTypeReadOnly: true,
  })),
  on(updateTakeoffLength, (state) => ({
    ...state,
    isTakeoffMeasureTypeReadOnly: true,
  }))
);

const clearStateActions = [takeoffPanelDestroyed.type] as string[];
export const clearFeatureState = <T>(reducer: ActionReducer<T, Action>) => {
  return (state: T, action: Action) => {
    if (clearStateActions.includes(action?.type)) {
      return reducer(undefined, { type: INIT });
    }
    return reducer(state, action);
  };
};
