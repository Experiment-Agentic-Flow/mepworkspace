import { createReducer, on, Action } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';

import * as HangersActions from './hangers.actions';
import { HangersEntity } from './hangers.models';

export const HANGERS_FEATURE_KEY = 'hangers';

export interface State extends EntityState<HangersEntity> {
  selectedId?: string | number; // which Hangers record has been selected
  loaded: boolean; // has the Hangers list been loaded
  error?: string | null; // last none error (if any)
}

export interface HangersPartialState {
  readonly [HANGERS_FEATURE_KEY]: State;
}

export const hangersAdapter: EntityAdapter<HangersEntity> = createEntityAdapter<HangersEntity>();

export const initialState: State = hangersAdapter.getInitialState({
  // set initial required properties
  loaded: false
});

const hangersReducer = createReducer(
  initialState,
  on(HangersActions.loadHangers, state => ({ ...state, loaded: false, error: null })),
  on(HangersActions.loadHangersSuccess, (state, { hangers }) =>
    hangersAdapter.addAll(hangers, { ...state, loaded: true })
  ),
  on(HangersActions.loadHangersFailure, (state, { error }) => ({ ...state, error }))
);

export function reducer(state: State | undefined, action: Action) {
  return hangersReducer(state, action);
}
