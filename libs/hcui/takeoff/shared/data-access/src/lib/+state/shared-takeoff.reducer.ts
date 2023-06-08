import { TakeoffDetail, TakeoffSize } from '@hcworkspace/hcui/takeoff/shared/model';
import { Action, ActionReducer, combineReducers, createFeatureSelector, createReducer, INIT, on } from '@ngrx/store';
import { Guid } from 'guid-typescript';
import * as SharedTakeoffAction from './shared-takeoff.actions';
import { takeoffDetailReducer } from './takeoff-detail/takeoff-detail.reducer';
import { takeoffLaborReducer, TakeoffLaborState } from './takeoff-labor/takeoff-labor.reducer';
import { takeoffMeasureReducer, TakeoffMeasureState } from './takeoff-measure/takeoff-measure.reducer';
import * as TakeoffPanelAction from './takeoff-panel/takeoff-panel.actions';
import { takeoffPanelReducer, TakeoffPanelState } from './takeoff-panel/takeoff-panel.reducer';
import { takeoffPricingReducer, TakeoffPricingState } from './takeoff-pricing/takeoff-pricing.reducer';
import { takeoffSizeReducer } from './takeoff-size/takeoff-size.reducer';

export const SHARED_TAKEOFF_FEATURE_KEY = 'sharedTakeoff';
export const getSharedTakeoffState = createFeatureSelector<SharedTakeoffState>(SHARED_TAKEOFF_FEATURE_KEY);

export interface SharedTakeoffPartialState {
  readonly [SHARED_TAKEOFF_FEATURE_KEY]: SharedTakeoffState;
}

export interface TakeoffIdState {
  value: string;
}

export const takeoffIdReducer = createReducer(
  { value: undefined },
  on(SharedTakeoffAction.takeoffContentLoading, (state) => ({
    ...state,
    value: Guid.create().toString(),
  }))
);

export interface SharedTakeoffState {
  id: TakeoffIdState;
  detail: TakeoffDetail;
  labor: TakeoffLaborState;
  measure: TakeoffMeasureState;
  pricing: TakeoffPricingState;
  takeoffPanel: TakeoffPanelState;
  size: TakeoffSize;
}

export const sharedTakeoffReducer = combineReducers<SharedTakeoffState>({
  id: takeoffIdReducer,
  detail: takeoffDetailReducer,
  labor: takeoffLaborReducer,
  measure: takeoffMeasureReducer,
  pricing: takeoffPricingReducer,
  takeoffPanel: takeoffPanelReducer,
  size: takeoffSizeReducer,
});

const clearStateActionTypes = [
  TakeoffPanelAction.takeoffPanelDestroyed.type,
  SharedTakeoffAction.takeoffCommitSuccess.type,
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
