import { createReducer, on, Action } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { SymbolPoint } from '@hcworkspace/data-models/estimate-models';
import * as SymbolPointsActions from './symbol-points.actions';

export const SYMBOL_POINTS_FEATURE_KEY = 'symbolPoints';

export interface SymbolPointsState {
  loaded: boolean,
  symbolPoints: SymbolPoint[],
  error: boolean
}

export const initialState: SymbolPointsState = {
  loaded: false,
  symbolPoints:[],
  error: false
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
);

export function reducer(state: SymbolPointsState | undefined, action: Action) {
  return symbolPointsReducer(state, action);
}
