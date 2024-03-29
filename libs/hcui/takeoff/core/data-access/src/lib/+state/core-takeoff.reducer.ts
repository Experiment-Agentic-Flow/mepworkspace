import { TakeoffContext, TakeoffDetail } from '@hcworkspace/hcui/takeoff/core/model';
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

export interface TakeoffContextState {
  value: TakeoffContext;
}

export const takeoffContextReducer = createReducer(
  { value: undefined },
  on(CoreTakeoffAction.contentLoading, (state) => ({
    ...state,
    value: TakeoffContext.Add
  })),
  on(CoreTakeoffAction.contentLoadingForEdit, (state, action) => ({
    ...state,
    value: TakeoffContext.Edit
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
  context: TakeoffContextState,
  detail: TakeoffDetail;
  labor: TakeoffLaborState;
  measure: TakeoffMeasureState;
  pricing: TakeoffPricingState;
  takeoffPanel: TakeoffPanelState;
}

export const coreTakeoffReducer = combineReducers<CoreTakeoffState>({
  id: takeoffIdReducer,
  context: takeoffContextReducer,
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
  TakeoffPanelAction.panelDestroyed.type
] as string[];
export const clearFeatureState = <T>(reducer: ActionReducer<T, Action>) => {
  return (state: T, action: Action) => {
    if (clearStateActionTypes.includes(action?.type)) {
      return reducer(undefined, { type: INIT });
    }
    return reducer(state, action);
  };
};
