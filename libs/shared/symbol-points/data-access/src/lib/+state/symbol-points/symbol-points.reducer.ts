import { createReducer, on, Action } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';

import * as SymbolPointsActions from './symbol-points.actions';
import { SymbolPointsEntity } from './symbol-points.models';

export const SYMBOL_POINTS_FEATURE_KEY = 'symbolPoints';

export interface State extends EntityState<SymbolPointsEntity> {
  selectedId?: string | number; // which SymbolPoints record has been selected
  loaded: boolean; // has the SymbolPoints list been loaded
  error?: string | null; // last known error (if any)
}

export interface SymbolPointsPartialState {
  readonly [SYMBOL_POINTS_FEATURE_KEY]: State;
}

export const symbolPointsAdapter: EntityAdapter<SymbolPointsEntity> = createEntityAdapter<SymbolPointsEntity>();

export const initialState: State = symbolPointsAdapter.getInitialState({
  // set initial required properties
  loaded: false,
});

const symbolPointsReducer = createReducer(
  initialState,
  on(SymbolPointsActions.loadSymbolPoints, (state) => ({ ...state, loaded: false, error: null })),
  on(SymbolPointsActions.loadSymbolPointsSuccess, (state, { symbolPoints }) =>
    symbolPointsAdapter.setAll(symbolPoints, { ...state, loaded: true })
  ),
  on(SymbolPointsActions.loadSymbolPointsFailure, (state, { error }) => ({ ...state, error }))
);

export function reducer(state: State | undefined, action: Action) {
  return symbolPointsReducer(state, action);
}
