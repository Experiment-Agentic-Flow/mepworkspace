import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as SinglelinediagramActions from './singlelinediagram.actions';
import { SinglelinediagramEntity } from './singlelinediagram.models';

export const SINGLELINEDIAGRAM_FEATURE_KEY = 'singlelinediagram';

export interface SinglelinediagramState extends EntityState<SinglelinediagramEntity> {
  selectedId?: string | number; // which Singlelinediagram record has been selected
  loaded: boolean; // has the Singlelinediagram list been loaded
  error?: string | null; // last known error (if any)
}

export interface SinglelinediagramPartialState {
  readonly [SINGLELINEDIAGRAM_FEATURE_KEY]: SinglelinediagramState;
}

export const singlelinediagramAdapter: EntityAdapter<SinglelinediagramEntity> =
  createEntityAdapter<SinglelinediagramEntity>();

export const initialSinglelinediagramState: SinglelinediagramState = singlelinediagramAdapter.getInitialState({
  // set initial required properties
  loaded: false,
});

const reducer = createReducer(
  initialSinglelinediagramState,
  on(SinglelinediagramActions.initSinglelinediagram, (state) => ({ ...state, loaded: false, error: null })),
  on(SinglelinediagramActions.loadSinglelinediagramSuccess, (state, { singlelinediagram }) =>
    singlelinediagramAdapter.setAll(singlelinediagram, { ...state, loaded: true })
  ),
  on(SinglelinediagramActions.loadSinglelinediagramFailure, (state, { error }) => ({ ...state, error }))
);

export function singlelinediagramReducer(state: SinglelinediagramState | undefined, action: Action) {
  return reducer(state, action);
}
