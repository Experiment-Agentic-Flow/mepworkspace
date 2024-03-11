import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { createReducer, on } from '@ngrx/store';
import * as TakeoffMeasureAction from './takeoff-measure.actions';
import * as CoreTakeoffAction from '../core-takeoff.actions';
import { TakeoffMeasure } from '@hcworkspace/hcui/takeoff/core/model';

export interface TakeoffMeasureState extends TakeoffMeasure {
  isTakeoffMeasureReadOnly: boolean;
  isInEditMode: boolean;
  isLinked: boolean;
  isInLinkingMode: boolean;
}

export const initialMeasureState: TakeoffMeasureState = {
  count: null,
  length: null,
  measureType: ItemMeasureType.Count,
  isTakeoffMeasureReadOnly: false,
  isInEditMode: false,
  isLinked: false,
  isInLinkingMode: false
};

export const takeoffMeasureReducer = createReducer<TakeoffMeasureState>(
  initialMeasureState,
  on(TakeoffMeasureAction.countCleared, (state) => ({
    ...state,
    count: null,
    isTakeoffMeasureReadOnly: false,
  })),
  on(TakeoffMeasureAction.lengthCleared, (state) => ({
    ...state,
    length: null,
    isTakeoffMeasureReadOnly: false,
  })),
  on(TakeoffMeasureAction.countUpdated, (state, action) => {
    const newState = {
      ...state,
      count: action.count,
    };

    const keepTakeoffMeasureReadOnly = (newState.isInEditMode && newState.isLinked) || newState.isInLinkingMode;
    
    if (!keepTakeoffMeasureReadOnly && !newState.count && !newState.length) {
      newState.isTakeoffMeasureReadOnly = false;
    }
    return newState;
  }),
  on(TakeoffMeasureAction.lengthUpdated, (state, action) => {
    const newState = {
      ...state,
      length: action.length,
    };

    const keepTakeoffMeasureReadOnly = (newState.isInEditMode && newState.isLinked) || newState.isInLinkingMode;;
    
    if (!keepTakeoffMeasureReadOnly && !newState.length && !newState.count) {
      newState.isTakeoffMeasureReadOnly = false;
    }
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
    isTakeoffMeasureReadOnly: true,
  })),
  on(CoreTakeoffAction.contentLoading, (state) => ({
    ...initialMeasureState,
  })),
  on(CoreTakeoffAction.contentLoadingForEdit, (state) => ({
    ...state,
    isInEditMode: true,
  })),
  on(CoreTakeoffAction.contentLoadingForLinking, (state) => ({
    ...state,
    isInLinkingMode: true,
  })),
  on(CoreTakeoffAction.detailsLoaded, (state, action) => ({
    ...state,
    measureType: action.details.measureType,
    length: action.length,
    count: action.count,
    isTakeoffMeasureReadOnly: action.isLinked,
    isLinked: action.isLinked
  })),
  on(CoreTakeoffAction.measureTypeChanged, (state, action) => ({
    ...state,
    measureType: action.measureType,
  }))
);
