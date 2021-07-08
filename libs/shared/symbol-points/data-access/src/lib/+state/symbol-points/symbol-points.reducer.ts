import { createReducer, on, Action } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { SymbolPoint } from '@hcworkspace/shared/symbol-points/data-access';

import * as SymbolPointsActions from './symbol-points.actions';
import { SymbolPointsEntity } from './symbol-points.models';

export const SYMBOL_POINTS_FEATURE_KEY = 'symbolPoints';


export interface SymbolPointsState {
  loaded: boolean,
  symbolPoints: SymbolPoint[],
}

export const initialState: SymbolPointsState = {
  loaded: false,
  symbolPoints:[],
}
export interface SymbolPointsPartialState {
  readonly [SYMBOL_POINTS_FEATURE_KEY]: SymbolPointsState;
}

export const symbolPointsAdapter: EntityAdapter<SymbolPointsEntity> = createEntityAdapter<SymbolPointsEntity>();


const symbolPointsReducer = createReducer(
  initialState,
  // on(SymbolPointsActions.loadSymbolPoints, (state) => ({ ...state, loaded: false, error: null })),
  
  // on(SymbolPointsActions.loadSymbolPointIDsSuccess, (state, action) => ({
  //   ...state,
  //   symbolIDs: action.payload,
  //   loadedSymbolIDs: true,
   
  // })),
  // on(SymbolPointsActions.loadSymbolPointIDsFailure, (state) => ({
  //   ...state,
  //   loadedSymbolIDs: false,
  // })),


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
      loaded: false
    };
  }),
);

export function reducer(state: SymbolPointsState | undefined, action: Action) {
  return symbolPointsReducer(state, action);
}
