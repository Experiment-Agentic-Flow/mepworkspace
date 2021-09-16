import { createReducer, on, Action } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';

import * as DistributorManagementActions from './distributor-management.actions';
import { DistributorManagementEntity } from './distributor-management.models';

export const DISTRIBUTOR_MANAGEMENT_FEATURE_KEY = 'distributorManagement';

export interface State extends EntityState<DistributorManagementEntity> {
  selectedId?: string | number; // which DistributorManagement record has been selected
  loaded: boolean; // has the DistributorManagement list been loaded
  error?: string | null; // last known error (if any)
}

export interface DistributorManagementPartialState {
  readonly [DISTRIBUTOR_MANAGEMENT_FEATURE_KEY]: State;
}

export const distributorManagementAdapter: EntityAdapter<DistributorManagementEntity> = createEntityAdapter<
  DistributorManagementEntity
>();

export const initialState: State = distributorManagementAdapter.getInitialState({
  // set initial required properties
  loaded: false,
});

const distributorManagementReducer = createReducer(
  initialState,
  on(DistributorManagementActions.loadDistributorManagement, (state) => ({ ...state, loaded: false, error: null })),
  on(DistributorManagementActions.loadDistributorManagementSuccess, (state, { distributorManagement }) =>
    distributorManagementAdapter.setAll(distributorManagement, { ...state, loaded: true })
  ),
  on(DistributorManagementActions.loadDistributorManagementFailure, (state, { error }) => ({ ...state, error }))
);

export function reducer(state: State | undefined, action: Action) {
  return distributorManagementReducer(state, action);
}
