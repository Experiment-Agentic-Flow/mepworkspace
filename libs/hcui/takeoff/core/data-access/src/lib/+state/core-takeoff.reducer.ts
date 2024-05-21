import { TakeoffMode as TakeoffMode, TakeoffDetail } from '@hcworkspace/hcui/takeoff/core/model';
import { Action, ActionReducer, combineReducers, createFeatureSelector, createReducer, INIT, on } from '@ngrx/store';
import { Guid } from 'guid-typescript';
import * as CoreTakeoffAction from './core-takeoff.actions';
import { takeoffDetailReducer } from './takeoff-detail/takeoff-detail.reducer';
import { takeoffLaborReducer, TakeoffLaborState } from './takeoff-labor/takeoff-labor.reducer';
import { takeoffMeasureReducer, TakeoffMeasureState } from './takeoff-measure/takeoff-measure.reducer';
import * as TakeoffPanelAction from './takeoff-panel/takeoff-panel.actions';
import { takeoffPanelReducer, TakeoffPanelState } from './takeoff-panel/takeoff-panel.reducer';
import { takeoffPricingReducer, TakeoffPricingState } from './takeoff-pricing/takeoff-pricing.reducer';

export const CORE_TAKEOFF_FEATURE_KEY = 'coreTakeoff';
export const getCoreTakeoffState = createFeatureSelector<CoreTakeoffState>(CORE_TAKEOFF_FEATURE_KEY);

export interface CoreTakeoffPartialState {
  readonly [CORE_TAKEOFF_FEATURE_KEY]: CoreTakeoffState;
}

export interface TakeoffIdState {
  value: string;
}

export interface TakeoffModeState {
  value: TakeoffMode;
}

export const takeoffModeReducer = createReducer(
  { value: undefined },
  on(CoreTakeoffAction.contentLoading, (state) => ({
    ...state,
    value: TakeoffMode.Add
  })),
  on(CoreTakeoffAction.contentLoadingForEdit, (state, action) => ({
    ...state,
    value: TakeoffMode.Edit
  })),
);

export const takeoffIdReducer = createReducer(
  { value: undefined },
  on(CoreTakeoffAction.contentLoading, (state) => ({
    ...state,
    value: Guid.create().toString(),
  })),
  on(CoreTakeoffAction.contentLoadingForEdit, (state, action) => ({
    ...state,
    value: action.id,
  })),
);

export interface CoreTakeoffState {
  id: TakeoffIdState;
  mode: TakeoffModeState,
  detail: TakeoffDetail;
  labor: TakeoffLaborState;
  measure: TakeoffMeasureState;
  pricing: TakeoffPricingState;
  takeoffPanel: TakeoffPanelState;
}

export const coreTakeoffReducer = combineReducers<CoreTakeoffState>({
  id: takeoffIdReducer,
  mode: takeoffModeReducer,
  detail: takeoffDetailReducer,
  labor: takeoffLaborReducer,
  measure: takeoffMeasureReducer,
  pricing: takeoffPricingReducer,
  takeoffPanel: takeoffPanelReducer,
});

const clearStateActionTypes = [
  CoreTakeoffAction.takeoffCommitSuccess.type,
  CoreTakeoffAction.takeoffEditSuccess.type,
  TakeoffPanelAction.panelCancelled.type,
  TakeoffPanelAction.panelDestroyed.type,
  TakeoffPanelAction.panelClosed.type,
] as string[];
export const clearFeatureState = <T>(reducer: ActionReducer<T, Action>) => {
  return (state: T, action: Action) => {
    if (clearStateActionTypes.includes(action?.type)) {
      return reducer(undefined, { type: INIT });
    }
    return reducer(state, action);
  };
};
