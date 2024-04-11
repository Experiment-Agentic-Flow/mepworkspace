import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { createReducer, on } from '@ngrx/store';
import * as TakeoffMeasureAction from './takeoff-measure.actions';
import * as CoreTakeoffAction from '../core-takeoff.actions';
import { TakeoffMeasure } from '@hcworkspace/hcui/takeoff/core/model';

export interface TakeoffMeasureState extends TakeoffMeasure {
}

export const initialMeasureState: TakeoffMeasureState = {
  count: null,
  length: null,
  measureType: null,
  isLinked: null,
};

export const takeoffMeasureReducer = createReducer<TakeoffMeasureState>(
  initialMeasureState,
  on(TakeoffMeasureAction.countCleared, (state) => ({
    ...state,
    count: null,
    isLinked: false,
  })),
  on(TakeoffMeasureAction.lengthCleared, (state) => ({
    ...state,
    length: null,
    isLinked: false,
  })),
  on(TakeoffMeasureAction.countUpdated, (state, action) => {
    const newState = {
      ...state,
      count: action.count,
    };
    return newState;
  }),
  on(TakeoffMeasureAction.lengthUpdated, (state, action) => {
    const newState = {
      ...state,
      length: action.length,
    };
    return newState;
  }),
  on(TakeoffMeasureAction.measureTypeSelected, (state, action) => {
    if (state.measureType !== action.measureType){
      return {
        ...state,
        measureType: action.measureType,
        count: null,
        length: null,
      };
    }
    else{
      return {...state};
    }
   
  }),
  on(CoreTakeoffAction.updateTakeoffCount, (state, action) => ({
    ...state,
    isLinked: !!action.quantity || !!state.length,
  })),
  on(CoreTakeoffAction.updateTakeoffLength, (state, action) => ({
    ...state,
    isLinked: !!action.quantity || !!state.count,
  })),
  on(CoreTakeoffAction.contentLoading, CoreTakeoffAction.contentLoadingForEdit, () => ({
    ...initialMeasureState,
  })),
  on(CoreTakeoffAction.detailsLoaded, (state, action) => ({
    ...state,
    measureType: action.details.measureType,
    length: action.length,
    count: action.count,
    isLinked: action.isLinked
  })),
  on(CoreTakeoffAction.measureTypeChanged, (state, action) => ({
    ...state,
    measureType: action.measureType,
    // When a consumer changes the type we look to maintain the consumer values unless 0 exists
    // In that case specifically we want to remove the 0 and reset back to initial state values of null
    // so that the values display empty as per default when the measure is changed and no value exists.
    // This is very opinionated behavior, we probably want to re-think on how to approach it.
    count: state.count === 0 ? null : state.count,
    length: state.length === 0 ? null : state.length
  }))
);
