import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Action, ActionReducer, createReducer, INIT, MetaReducer, on } from '@ngrx/store';
import { Guid } from 'guid-typescript';
import {
  contentSelected,
  measureTypeSelected,
  takeoffCountCleared,
  takeoffCountUpdated,
  takeoffDetailsLoaded,
  takeoffLengthCleared,
  takeoffLengthUpdated,
  takeoffPanelCancelled,
  takeoffPanelClosed,
  takeoffPanelDestroyed,
  takeoffPriceCalculated,
  takeoffPriceLoaded,
} from './shared-takeoff.actions';

export const SHARED_TAKEOFF_FEATURE_KEY = 'sharedTakeoff';

export interface SharedTakeoffState {
  activeTakeoff: ActiveTakeoff | undefined;
  isTakeoffQuantityReadOnly: boolean;
  isTakeoffPanelOpen: boolean;
  isLoaded: boolean;
}

export const initialState: SharedTakeoffState = {
  activeTakeoff: undefined,
  isTakeoffQuantityReadOnly: false,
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
    isLoaded: true,
  })),
  on(takeoffPanelCancelled, takeoffPanelClosed, (state) => ({
    ...state,
    activeTakeoff: undefined,
    isTakeoffQuantityReadOnly: false,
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
      pricing: undefined
    },
    isTakeoffPanelOpen: true,
    isLoaded: false,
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
  }),
  on(takeoffPriceCalculated, (state, action) => ({
    ...state,
    activeTakeoff: {
      ...state.activeTakeoff,
      pricing: {
        ...state.activeTakeoff.pricing,
        priceTotal: action.priceTotal,
      }
    }
  })),
  on(takeoffPriceLoaded, (state, action) => ({
    ...state,
    activeTakeoff: {
      ...state.activeTakeoff,
      pricing: {
        ...state.activeTakeoff.pricing,
        price: action.price,
        priceQuantity: action.priceQuantity
      }
    }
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
