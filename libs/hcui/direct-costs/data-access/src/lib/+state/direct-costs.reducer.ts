import { createReducer, on, Action } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';

import * as DirectCostsActions from './direct-costs.actions';
import { DirectCostsEntity } from './direct-costs.models';

export const DIRECT_COSTS_FEATURE_KEY = 'directCosts';

export interface State extends EntityState<DirectCostsEntity> {
  selectedId?: string | number; // which DirectCosts record has been selected
  loaded: boolean; // has the DirectCosts list been loaded
  error?: string | null; // last known error (if any)
}

export interface DirectCostsPartialState {
  readonly [DIRECT_COSTS_FEATURE_KEY]: State;
}

export const directCostsAdapter: EntityAdapter<DirectCostsEntity> = createEntityAdapter<DirectCostsEntity>();

export const initialState: State = directCostsAdapter.getInitialState({
  // set initial required properties
  loaded: false,
});

const directCostsReducer = createReducer(
  initialState,
  on(DirectCostsActions.loadDirectCosts, (state) => ({ ...state, loaded: false, error: null })),
  on(DirectCostsActions.loadDirectCostsSuccess, (state, { directCosts }) =>
    directCostsAdapter.setAll(directCosts, { ...state, loaded: true })
  ),
  on(DirectCostsActions.loadDirectCostsFailure, (state, { error }) => ({ ...state, error }))
);

export function reducer(state: State | undefined, action: Action) {
  return directCostsReducer(state, action);
}
