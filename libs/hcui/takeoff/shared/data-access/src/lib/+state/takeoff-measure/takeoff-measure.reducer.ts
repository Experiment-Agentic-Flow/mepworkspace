import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { createReducer, on } from '@ngrx/store';
import * as TakeoffMeasureAction from './takeoff-measure.actions';
import * as SharedTakeoffAction from '../shared-takeoff.actions';
import { TakeoffMeasure } from '@hcworkspace/hcui/takeoff/shared/model';

export interface TakeoffMeasureState extends TakeoffMeasure {
  isTakeoffMeasureTypeReadOnly: boolean;
}

export const initialMeasureState: TakeoffMeasureState = {
  count: null,
  length: null,
  measureType: ItemMeasureType.Count,
  isTakeoffMeasureTypeReadOnly: false,
};

export const takeoffMeasureReducer = createReducer<TakeoffMeasureState>(
  initialMeasureState,
  on(TakeoffMeasureAction.takeoffCountCleared, (state) => ({
    ...state,
    count: null,
    isTakeoffMeasureTypeReadOnly: false,
  })),
  on(TakeoffMeasureAction.takeoffLengthCleared, (state) => ({
    ...state,
    length: null,
    isTakeoffMeasureTypeReadOnly: false,
  })),
  on(TakeoffMeasureAction.takeoffCountUpdated, (state, action) => ({
    ...state,
    count: action.count,
  })),
  on(TakeoffMeasureAction.takeoffLengthUpdated, (state, action) => ({
    ...state,
    length: action.length,
  })),
  on(TakeoffMeasureAction.measureTypeSelected, (state, action) => {
    return {
      ...state,
      measureType: action.measureType,
      count: null,
      length: null,
    };
  }),
  on(SharedTakeoffAction.updateTakeoffCount, (state, action) => ({
    ...state,
    isTakeoffMeasureTypeReadOnly: action.quantity > 0 || state.length > 0,
  })),
  on(SharedTakeoffAction.updateTakeoffLength, (state, action) => ({
    ...state,
    isTakeoffMeasureTypeReadOnly: action.quantity > 0 || state.count > 0,
  })),
  on(SharedTakeoffAction.takeoffContentLoading, (state) => ({
    ...initialMeasureState,
  })),
  on(SharedTakeoffAction.takeoffDetailsLoaded, (state, action) => ({
    ...state,
    measureType: action.details.measureType,
  })),
  on(SharedTakeoffAction.measureTypeChanged, (state, action) => ({
    ...state,
    measureType: action.measureType,
  }))
);
