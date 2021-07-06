import { createReducer, on, Action } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';

import * as SymbolPointsActions from './symbol-points.actions';
import { SymbolPointsEntity } from './symbol-points.models';

export const SYMBOL_POINTS_FEATURE_KEY = 'symbolPoints';


export interface SymbolPointsState {
  loaded: boolean,
  symbolIDs: any[],
  symbolPoints: any[],
  IsSymbolPointsLoaded: boolean,
}

export const initialState: SymbolPointsState = {
  loaded: false,
  symbolIDs: [],
  symbolPoints:[],
  IsSymbolPointsLoaded: false
}
export interface SymbolPointsPartialState {
  readonly [SYMBOL_POINTS_FEATURE_KEY]: SymbolPointsState;
}

export const symbolPointsAdapter: EntityAdapter<SymbolPointsEntity> = createEntityAdapter<SymbolPointsEntity>();


const symbolPointsReducer = createReducer(
  initialState,
  on(SymbolPointsActions.loadSymbolPoints, (state) => ({ ...state, loaded: false, error: null })),
  
  on(SymbolPointsActions.loadSymbolPointIDsSuccess, (state, action) => ({
    ...state,
    symbolIDs: action.payload,
    loadedSymbolIDs: true,
   
  })),
  on(SymbolPointsActions.loadSymbolPointIDsFailure, (state) => ({
    ...state,
    loadedSymbolIDs: false,
  })),


  on(SymbolPointsActions.loadSymbolPointsSuccess, (state, action) => {
    return {
      ...state,
      symbolPoints: action.payload,
      IsSymbolPointsLoaded: true
    };
  }),
 
  on(SymbolPointsActions.loadSymbolPointsFailure, (state) => {
    return {
      ...state,
      IsSymbolPointsLoaded: false
    };
  }),
);

export function reducer(state: SymbolPointsState | undefined, action: Action) {
  return symbolPointsReducer(state, action);
}
