import { createReducer, on } from '@ngrx/store';
import { TakeoffLabor } from 'libs/hcui/takeoff/shared/model/src/lib/takeoff-labor.model';
import { takeoffContentLoading, takeoffLaborCalculated, takeoffLaborLoaded, takeoffPriceAndLaborCalculated } from '../shared-takeoff.actions';
import { measureTypeSelected, takeoffCountCleared, takeoffLengthCleared } from '../takeoff-measure/takeoff-measure.actions';
import { updateLabor, updateLaborUnit, laborCleared, laborUnitCleared } from '../takeoff-labor/takeoff-labor.actions';

export interface TakeoffLaborState extends TakeoffLabor {}

export const initialLaborState: TakeoffLaborState = {
  labor: 0,
  laborQuantity: 1,
  laborTotal: 0,
};

export const takeoffLaborReducer = createReducer<TakeoffLaborState>(
  initialLaborState,
  on(measureTypeSelected, (state) => ({
    ...state,
    laborTotal: 0,
  })),
  on(takeoffCountCleared, (state) => ({
    ...state,
    laborTotal: 0,
  })),
  on(takeoffLengthCleared, (state) => ({
    ...state,
    laborTotal: 0,
  })),
  on(takeoffLaborCalculated, (state, action) => ({
    ...state,
    laborTotal: action.laborTotal,
  })),
  on(takeoffLaborLoaded, (state, action) => {
    return {
      ...state,
      labor: action.labor || 0,
      laborQuantity: action.laborQuantity || 1,
      laborTotal: 0,
    };
  }),
  on(takeoffContentLoading, (state, action) => ({
    ...initialLaborState
  })),
  on(takeoffPriceAndLaborCalculated, (state, action) => ({
    ...state,
    labor: action.labor,
    laborQuantity: action.laborQuantity || 1,
    laborTotal: action.laborTotal
  })),
  on(updateLabor, (state, action) => ({
    ...state,
    labor: action.labor,
  })),
  on(updateLaborUnit, (state, action) => ({
    ...state,
    laborQuantity: action.laborUnit || 1,
  })),
  on(laborCleared, (state, action) => ({
    ...state,
    labor: 0,
  })),
  on(laborUnitCleared, (state, action) => ({
    ...state,
    laborQuantity: 1,
  }))
);
