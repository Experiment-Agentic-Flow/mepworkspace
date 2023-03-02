import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as SupplyActions from './supply.actions';
import { SupplyEntity } from './supply.models';

export const SUPPLY_FEATURE_KEY = 'supply';

export interface SupplyState extends EntityState<SupplyEntity> {
  selectedId?: string | number; // which Supply record has been selected
  loaded: boolean; // has the Supply list been loaded
  error?: string | null; // last known error (if any)
}

export interface SupplyPartialState {
  readonly [SUPPLY_FEATURE_KEY]: SupplyState;
}

export const supplyAdapter: EntityAdapter<SupplyEntity> = createEntityAdapter<SupplyEntity>();

export const initialSupplyState: SupplyState = supplyAdapter.getInitialState({
  // set initial required properties
  loaded: false,
});

const reducer = createReducer(
  initialSupplyState,
  on(SupplyActions.initSupply, (state) => ({ ...state, loaded: false, error: null })),
  on(SupplyActions.loadSupplySuccess, (state, { supply }) => supplyAdapter.setAll(supply, { ...state, loaded: true })),
  on(SupplyActions.loadSupplyFailure, (state, { error }) => ({ ...state, error })),
  on(SupplyActions.addSupplySuccess, (state, { supply }) => supplyAdapter.addOne(supply, { ...state, selectedId: supply.id })),
  on(SupplyActions.addSupplyFailure, (state, { error }) => ({ ...state, error })),
  on(SupplyActions.selectSupplySuccess, (state, { supplyId }) => ({ ...state, selectedId: supplyId })),
  on(SupplyActions.selectSupplyFailure, (state, { error }) => ({ ...state, error }))
);

export function supplyReducer(state: SupplyState | undefined, action: Action) {
  return reducer(state, action);
}
