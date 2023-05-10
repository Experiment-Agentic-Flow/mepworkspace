import { Action, ActionReducer, combineReducers, createFeatureSelector, createReducer, INIT, on } from '@ngrx/store';
import { Guid } from 'guid-typescript';
import * as TakeoffAction from './takeoff.actions';
import * as TakeoffPanelAction from './takeoff-panel/takeoff-panel.actions';
import { takeoffPanelReducer, TakeoffPanelState } from './takeoff-panel/takeoff-panel.reducer';

export const TAKEOFF_FEATURE_KEY = 'Takeoff';
export const getTakeoffState = createFeatureSelector<TakeoffState>(TAKEOFF_FEATURE_KEY);

export interface TakeoffPartialState {
  readonly [TAKEOFF_FEATURE_KEY]: TakeoffState;
}

export interface TakeoffIdState {
  value: string;
}

export const takeoffIdReducer = createReducer(
  { value: undefined },
  on(TakeoffAction.takeoffContentLoading, (state) => ({
    ...state,
    value: Guid.create().toString(),
  }))
);

export interface TakeoffState {
  takeoffPanel: TakeoffPanelState;
}

export const takeoffReducer = combineReducers<TakeoffState>({
  takeoffPanel: takeoffPanelReducer,
});

const clearStateActionTypes = [
  TakeoffPanelAction.takeoffPanelDestroyed.type,
  TakeoffAction.takeoffCommitSuccess.type,
  TakeoffPanelAction.takeoffPanelCancelled.type,
] as string[];
export const clearFeatureState = <T>(reducer: ActionReducer<T, Action>) => {
  return (state: T, action: Action) => {
    if (clearStateActionTypes.includes(action?.type)) {
      return reducer(undefined, { type: INIT });
    }
    return reducer(state, action);
  };
};
