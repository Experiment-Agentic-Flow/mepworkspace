import { createReducer, on, Action } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { SymbolPoint } from '@hcworkspace/data-models/estimate-models';
import * as SymbolPointsActions from './symbol-points.actions';

export const SYMBOL_POINTS_FEATURE_KEY = 'symbolPoints';

export interface SymbolPointsState {
  loaded: boolean,
  symbolPoints: SymbolPoint[],
  error: boolean,
  selectedSymbolPointIds: string[],
  loadedSelectedSymbolPointIds: boolean,
  loadedupdatedSymbolPointIds: boolean
}

export const initialState: SymbolPointsState = {
  loaded: false,
  symbolPoints:[],
  error: false,
  selectedSymbolPointIds: [],
  loadedSelectedSymbolPointIds: false,
  loadedupdatedSymbolPointIds: false
}
export interface SymbolPointsPartialState {
  readonly [SYMBOL_POINTS_FEATURE_KEY]: SymbolPointsState;
}

const symbolPointsReducer = createReducer(
  initialState,
  on(SymbolPointsActions.loadSymbolPointsSuccess, (state, action) => {
    return {
      ...state,
      symbolPoints: action.payload,
      loaded: true
    };
  }),
 
  on(SymbolPointsActions.loadSymbolPointsFailure, (state) => {
    return {
      ...state,
      error: true
    };
  }),

  // selected symbol points
  on(SymbolPointsActions.loadSelectedSymbolPointIds, (state) => {
    return {
      ...state
    }
  }),

  on(SymbolPointsActions.loadSelectedSymbolPointIdsSuccess, (state, action) => {
    return {
      ...state,
      selectedSymbolPointIds: action.payload,
      loadedSelectedSymbolPointIds: true
    }
  }),

  on(SymbolPointsActions.loadSelectedSymbolPointIdsFailure, (state) => {
    return {
      ...state,
      loadedSelectedSymbolPointIds: false
    }
  }),

  //updated symbol points
  on(SymbolPointsActions.loadUpdatedSymbolPointIds, (state) => {
    return {
      ...state,
    }
  }),

  on(SymbolPointsActions.loadUpdatedSymbolPointIdsSuccess, (state, action) => {
    return {
      ...state,
      selectedSymbolPointIds: action.payload,
      loadedupdatedSymbolPointIds: true
    };
  }),

  on(SymbolPointsActions.loadUpdatedSymbolPointIdsFailure, (state) => {
    return {
      ...state,
      loadedupdatedSymbolPointIds: false
    };
  }),
);

export function reducer(state: SymbolPointsState | undefined, action: Action) {
  return symbolPointsReducer(state, action);
}
