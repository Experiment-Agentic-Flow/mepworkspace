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
  on(TakeoffMeasureAction.takeoffCountUpdated, (state, action) => {
    const newState = {
      ...state,
      count: action.count,
    };
    if (!newState.count && !newState.length) {
      newState.isTakeoffMeasureTypeReadOnly = false;
    }
    return newState;
  }),
  on(TakeoffMeasureAction.takeoffLengthUpdated, (state, action) => {
    const newState = {
      ...state,
      length: action.length,
    };
    if (!newState.length && !newState.count) {
      newState.isTakeoffMeasureTypeReadOnly = false;
    }
    return newState;
  }),
  on(TakeoffMeasureAction.measureTypeSelected, (state, action) => {
    return {
      ...state,
      measureType: action.measureType,
      count: null,
      length: null,
    };
  }),
  on(SharedTakeoffAction.updateTakeoffCount, (state) => ({
      ...state,
      isTakeoffMeasureTypeReadOnly: true,
  })),
  on(SharedTakeoffAction.updateTakeoffLength, (state) => ({
    ...state,
    isTakeoffMeasureTypeReadOnly: true,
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
