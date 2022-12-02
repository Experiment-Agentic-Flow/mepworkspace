import { Action, createReducer, on } from '@ngrx/store';
import { startTakeoff } from './shared-takeoff.actions';

export const SHARED_TAKEOFF_FEATURE_KEY = 'sharedTakeoff';

export interface SharedTakeoffState {
  isTakeoffPanelOpen: boolean;
}
export interface SharedTakeoffPartialState {
  readonly [SHARED_TAKEOFF_FEATURE_KEY]: SharedTakeoffState;
}

export const initialState: SharedTakeoffState = {
  isTakeoffPanelOpen: false
};

export const sharedTakeoffReducer = createReducer(
  initialState,
  on(startTakeoff, (state) => ({
    ...state,
    isTakeoffPanelOpen: true
  })),
);

export function reducer(state: SharedTakeoffState | undefined, action: Action) {
  return sharedTakeoffReducer(state, action);
}

