import { Action, createReducer, on } from '@ngrx/store';
import * as OrchestrationAction from './orchestration.actions';

// OrchestrationState is used to manage actions which have to be dispatched based on a feature flag in the login+customer selection process
// Each action with feature flag is described by the flag name, a typed action that represents the action dispatched in case a flag is true and a flag that indicates if the action was executed (initially set to false)
// When an action with feature flag is handled (with executeActionWithFeatureFlag action), the state will be updated by changing the isExecuted property to true for the executed action
// The boolean value of a flag is checked in effects, so all the actions that use a feature flag in the login+customer selection process must be set in the initialState->actionsWithFeatureFlag array



export const ORCHESTRATION_FEATURE_KEY = 'orchestration';

export interface OrchestrationState {
}

export interface OrchestrationPartialState {
  readonly [ORCHESTRATION_FEATURE_KEY]: OrchestrationState;
}

export const initialState: OrchestrationState = {
  actionsWithFeatureFlag: [
  ],
};

export const reducer = createReducer(
  initialState,
);
