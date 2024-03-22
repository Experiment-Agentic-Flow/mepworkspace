import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { createReducer, on } from '@ngrx/store';
import * as TakeoffMeasureAction from './takeoff-measure.actions';
import * as CoreTakeoffAction from '../core-takeoff.actions';
import { TakeoffMeasure } from '@hcworkspace/hcui/takeoff/core/model';

export interface TakeoffMeasureState extends TakeoffMeasure {
  isLinked: boolean | null;
}

export const initialMeasureState: TakeoffMeasureState = {
  count: null,
  length: null,
  measureType: ItemMeasureType.Count,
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
  on(CoreTakeoffAction.updateTakeoffCount, CoreTakeoffAction.updateTakeoffLength, (state) => ({
    ...state,
    isLinked: true,
  })),
  on(CoreTakeoffAction.contentLoading, CoreTakeoffAction.contentLoadingForEdit, () => ({
    ...initialMeasureState,
  })),
  on(CoreTakeoffAction.detailsLoaded, (state, action) => ({
    ...state,
    measureType: action.details.measureType,
    length: action.isLinked ? action.length || null : action.length,
    count: action.isLinked ? action.count || null : action.count,
    isLinked: action.isLinked
  })),
  on(CoreTakeoffAction.measureTypeChanged, (state, action) => ({
    ...state,
    measureType: action.measureType,
    count: null,
    length: null
  }))
);
