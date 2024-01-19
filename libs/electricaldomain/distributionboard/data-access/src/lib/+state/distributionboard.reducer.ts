import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as DistributionboardActions from './distributionboard.actions';
import { DistributionboardEntity } from './distributionboard.models';

export const DISTRIBUTIONBOARD_FEATURE_KEY = 'distributionboard';

export interface DistributionboardState extends EntityState<DistributionboardEntity> {
  selectedId?: string | number; // which Distributionboard record has been selected
  loaded: boolean; // has the Distributionboard list been loaded
  error?: string | null; // last known error (if any)
}

export interface DistributionboardPartialState {
  readonly [DISTRIBUTIONBOARD_FEATURE_KEY]: DistributionboardState;
}

export const distributionboardAdapter: EntityAdapter<DistributionboardEntity> =
  createEntityAdapter<DistributionboardEntity>();

export const initialDistributionboardState: DistributionboardState = distributionboardAdapter.getInitialState({
  // set initial required properties
  loaded: false,
});

const reducer = createReducer(
  initialDistributionboardState,
  on(DistributionboardActions.initDistributionboard, (state) => ({ ...state, loaded: false, error: null })),
  on(DistributionboardActions.loadDistributionboardSuccess, (state, { distributionboard }) =>
    distributionboardAdapter.setAll(distributionboard, { ...state, loaded: true })
  ),
  on(DistributionboardActions.loadDistributionboardFailure, (state, { error }) => ({ ...state, error }))
);

export function distributionboardReducer(state: DistributionboardState | undefined, action: Action) {
  return reducer(state, action);
}
