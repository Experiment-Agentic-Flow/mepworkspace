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
import { takeoffContextReducer, TakeoffContextState } from './takeoff-context/takeoff-context.reducer';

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
  isTwoStage: boolean;
}

export const takeoffModeReducer = createReducer(
  { value: undefined, isTwoStage: false },
  on(CoreTakeoffAction.contentLoading, (state, action) => ({
    ...state,
    value: TakeoffMode.Add,
    isTwoStage: action.isTwoStageCommit ?? false,
  })),
  on(CoreTakeoffAction.contentLoadingForEdit, (state, action) => ({
    ...state,
    value: TakeoffMode.Edit,
    isTwoStage: false,
  }))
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
  }))
);

export interface CoreTakeoffState {
  id: TakeoffIdState;
  mode: TakeoffModeState; // Move this to context state
  context: TakeoffContextState;
  detail: TakeoffDetail;
  labor: TakeoffLaborState;
  measure: TakeoffMeasureState;
  pricing: TakeoffPricingState;
  takeoffPanel: TakeoffPanelState;
}

export const coreTakeoffReducer = combineReducers<CoreTakeoffState>({
  id: takeoffIdReducer,
  mode: takeoffModeReducer,
  context: takeoffContextReducer,
  detail: takeoffDetailReducer,
  labor: takeoffLaborReducer,
  measure: takeoffMeasureReducer,
  pricing: takeoffPricingReducer,
  takeoffPanel: takeoffPanelReducer,
});

const measureUpdateActionTypes = [
  CoreTakeoffAction.updateTakeoffCount.type,
  CoreTakeoffAction.updateTakeoffLength.type,
] as string[];

export const preserveMeasureOnExternalCommit = (reducer: ActionReducer<CoreTakeoffState, Action>) => {
  return (state: CoreTakeoffState, action: Action) => {
    // When the meaure is linked (graphical) and it has been committed, we should not accept any further measure updates to preserve the integrity of the committed measure 
    if (state?.context?.isLinkedMeasureCommitted &&
      measureUpdateActionTypes.includes(action?.type)
    ) {
      return state;
    }
    return reducer(state, action);
  };
};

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
