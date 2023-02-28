import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Action, ActionReducer, createReducer, INIT, MetaReducer, on } from '@ngrx/store';
import { Guid } from 'guid-typescript';
import {
  contentSelected,
  takeoffDetailsLoaded,
  takeoffPanelCancelled,
  takeoffPanelClosed,
  takeoffPanelDestroyed,
} from './shared-takeoff.actions';
import {
  takeoffCountCleared,
  takeoffCountUpdated,
  takeoffLengthCleared,
  takeoffLengthUpdated,
  measureTypeSelected
} from './takeoff-measure/takeoff-measure.actions';
import { takeoffPriceCalculated, takeoffPriceLoaded } from './takeoff-pricing/takeoff-pricing.actions';
import { takeoffLaborCalculated, takeoffLaborLoaded } from './takeoff-labor/takeoff-labor.actions';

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
      pricing: {
        price: 0,
        priceQuantity: 1,
        priceTotal: 0
      },
      labor: {
        labor: 0,
        laborUnit: 1,
        laborTotal: 0
      }

    },
    isTakeoffPanelOpen: true,
    isLoaded: false,
  })),
  on(takeoffCountCleared, (state) => ({
    ...state,
    activeTakeoff: { 
      ...state.activeTakeoff, 
      count: null, 
      pricing: {
        ...state.activeTakeoff.pricing,
        priceTotal: 0
      },
      labor: {
        ...state.activeTakeoff.labor,
        laborTotal: 0
      }
    },
    isTakeoffQuantityReadOnly: false,
    
  })),
  on(takeoffLengthCleared, (state) => ({
    ...state,
    activeTakeoff: { 
      ...state.activeTakeoff, 
      length: null,
      pricing: {
        ...state.activeTakeoff.pricing,
        priceTotal: 0
      },
      labor:{
        ...state.activeTakeoff.labor,
        laborTotal: 0
      } 
    },
    isTakeoffQuantityReadOnly: false,
  })),
  on(takeoffCountUpdated, (state, action) => ({
    ...state,
    activeTakeoff: { 
      ...state.activeTakeoff, 
      count: action.count,
    },
  })),
  on(takeoffLengthUpdated, (state, action) => ({
    ...state,
    activeTakeoff: { 
      ...state.activeTakeoff, 
      length: action.length
    },
  })),
  on(measureTypeSelected, (state, action) => {
    return {
      ...state,
      activeTakeoff: {
        ...state.activeTakeoff,
        measureType: action.measureType,
        count: null,
        length: null,
        pricing: {
          ...state.activeTakeoff.pricing,
          priceTotal: 0
        },
        labor: {
          ...state.activeTakeoff.labor,
          laborTotal: 0
        }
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
  on(takeoffPriceLoaded, (state, action) => {
    return {
        ...state,
        activeTakeoff: {
          ...state.activeTakeoff,
          pricing: {
            ...state.activeTakeoff.pricing,
            price: action.price,
            priceQuantity: action.priceQuantity,
            priceTotal: 0 
          }
        }
      };
    }),
    on(takeoffLaborCalculated, (state, action) => ({
      ...state,
      activeTakeoff: {
        ...state.activeTakeoff,
        labor: {
          ...state.activeTakeoff.labor,
          laborTotal: action.laborTotal,
        }
      }
    })),
    on(takeoffLaborLoaded, (state, action) => {
      return {
          ...state,
          activeTakeoff: {
            ...state.activeTakeoff,
            labor: {
              ...state.activeTakeoff.labor,
              labor: action.labor,
              laborUnit: action.laborUnit,
              laborTotal: 0 
            }
          }
        };
      })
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
