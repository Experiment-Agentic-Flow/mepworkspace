import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { createReducer, on } from '@ngrx/store';
import * as TakeoffMeasureAction from './takeoff-measure.actions';
import * as CoreTakeoffAction from '../core-takeoff.actions';
import { TakeoffMeasure } from '@hcworkspace/hcui/takeoff/core/model';

export interface TakeoffMeasureState extends TakeoffMeasure {
  isLengthAndCountAllowed: boolean
}

export const initialMeasureState: TakeoffMeasureState = {
  count: null,
  length: null,
  measureType: null,
  isLinked: null,
  isLengthAndCountAllowed: false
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
      count: action.quantity,
    };
    return newState;
  }),
  on(TakeoffMeasureAction.lengthUpdated, (state, action) => {
    const newState = {
      ...state,
      length: action.quantity,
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
  on(CoreTakeoffAction.updateTakeoffCount, (state, action) => {
    if(state.measureType === ItemMeasureType.Length && !state.isLengthAndCountAllowed) {
      return state;
    }
    const hasCount = !!action.quantity;
    const hasLength = !!state.length;
    return {
    ...state,
    count: action.quantity,
    isLinked: hasCount || hasLength,
  }}),
  on(CoreTakeoffAction.updateTakeoffLength, (state, action) => {
    const hasLength = !!action.quantity;
    const hasCount = !!state.count;
    return {
    ...state,
    length: action.quantity,
    isLinked: hasLength || hasCount,
  }}),
  on(CoreTakeoffAction.contentLoading, CoreTakeoffAction.contentLoadingForEdit, () => ({
    ...initialMeasureState,
  })),
  on(CoreTakeoffAction.detailsLoaded, (state, action) => ({
    ...state,
    measureType: action.details.measureType,
    length: action.length,
    count: action.count,
    isLinked: action.isLinked,
    isLengthAndCountAllowed: action.isLengthAndCountAllowed,
  })),
  on(CoreTakeoffAction.measureTypeChanged, (state, action) => ({
    ...state,
    isLengthAndCountAllowed: action.isLengthAndCountAllowed,
    measureType: action.measureType,
    // When a consumer changes the type we look to maintain the consumer quantity values unless that value is 0.
    // In the case of 0 specifically we want to remove it and reset back to initial state values of null so that the value
    // display as empty (as per default when the measure is changed) and no value exists.
    // This is very opinionated behavior and not one that entirely makes sense. Raised HON-26282 to investigate further.
    count: state.count === 0 ? null : state.count,
    length: state.length === 0 ? null : state.length
  }))
);
