import { createReducer, Action } from '@ngrx/store';


export const ORCHESTRATION_FEATURE_KEY = 'orchestration';

export interface OrchestrationState {
  loaded: boolean;
}

export interface OrchestrationPartialState {
  readonly [ORCHESTRATION_FEATURE_KEY]: OrchestrationState;
}

export const initialState: OrchestrationState = {
  loaded: false,
};

const orchestrationReducer = createReducer(
  initialState,
);

export function reducer(state: OrchestrationState | undefined, action: Action) {
  return orchestrationReducer(state, action);
}
