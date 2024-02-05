import { createReducer, on } from '@ngrx/store';
import * as CoreTakeoffAction from '../core-takeoff.actions';
import * as TakeoffMeasureAction from '../takeoff-measure/takeoff-measure.actions';
import * as TakeoffLaborAction from '../takeoff-labor/takeoff-labor.actions';
import { TakeoffLabor } from '@hcworkspace/hcui/takeoff/core/model';

export interface TakeoffLaborState extends TakeoffLabor {}

export const initialLaborState: TakeoffLaborState = {
  labor: 0,
  laborQuantity: 1,
  laborTotal: 0,
  laborValues: new Map<string, number>(),
};

export const takeoffLaborReducer = createReducer<TakeoffLaborState>(
  initialLaborState,
  on(TakeoffMeasureAction.measureTypeSelected, (state) => ({
    ...state,
    laborTotal: 0,
  })),
  on(TakeoffMeasureAction.countCleared, (state) => ({
    ...state,
    laborTotal: 0,
  })),
  on(TakeoffMeasureAction.lengthCleared, (state) => ({
    ...state,
    laborTotal: 0,
  })),
  on(CoreTakeoffAction.laborTotalCalculated, (state, action) => ({
    ...state,
    laborTotal: action.laborTotal,
  })),
  on(CoreTakeoffAction.laborLoaded, (state, action) => {
    return {
      ...state,
      labor: action.labor || 0,
      laborQuantity: action.laborQuantity || 1,
      laborTotal: 0,
      laborValues: action.laborValues || new Map<string, number>(),
    };
  }),
  on(CoreTakeoffAction.contentLoading, (state, action) => ({
    ...initialLaborState,
  })),
  on(CoreTakeoffAction.priceAndLaborCalculated, (state, action) => ({
    ...state,
    labor: action.labor,
    laborQuantity: action.laborQuantity || 1,
    laborTotal: action.laborTotal,
  })),
  on(TakeoffLaborAction.laborHoursUpdated, (state, action) => ({
    ...state,
    labor: action.labor,
  })),
  on(TakeoffLaborAction.laborQuantityUpdated, (state, action) => ({
    ...state,
    laborQuantity: action.laborUnit,
  })),
  on(TakeoffLaborAction.laborHoursCleared, (state, action) => ({
    ...state,
    labor: 0,
  })),
  on(TakeoffLaborAction.laborQuantityCleared, (state, action) => ({
    ...state,
    laborQuantity: 1,
  }))
);
