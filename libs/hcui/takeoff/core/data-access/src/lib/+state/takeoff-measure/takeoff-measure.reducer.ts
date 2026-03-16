import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { createReducer, on } from '@ngrx/store';
import * as TakeoffMeasureAction from './takeoff-measure.actions';
import * as CoreTakeoffAction from '../core-takeoff.actions';
import { TakeoffMeasure } from '@hcworkspace/hcui/takeoff/core/model';

export interface TakeoffMeasureState extends TakeoffMeasure {
  isLengthAndCount: boolean;
}

export const initialMeasureState: TakeoffMeasureState = {
  count: null,
  length: null,
  measureType: null,
  parallelRuns: 1,
  isLinked: null,
  isLengthAndCount: false,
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
  on(TakeoffMeasureAction.parallelRunsUpdated, (state, action) => ({
    ...state,
    parallelRuns: action.parallelRuns,
  })),
  on(TakeoffMeasureAction.measureTypeSelected, (state, action) => {
    if (state.measureType !== action.measureType) {
      return {
        ...state,
        measureType: action.measureType,
        count: null,
        length: null,
      };
    } else {
      return { ...state };
    }
  }),
  on(CoreTakeoffAction.updateTakeoffCount, (state, action) => {
    // This guard is needed specifically for assembly takeoff where an assembly defined as length takeoff can actually be
    // length only or length + count based.
    // When length based only, count values are not accepted (default behavior)
    // When length + count based, count values are accepted (override behavior)
    // Raised HON-26282 to investigate further
    if (state.measureType === ItemMeasureType.Length && !state.isLengthAndCount) {
      return state;
    }
    const hasCount = !!action.quantity;
    const hasLength = !!state.length;
    return {
      ...state,
      count: action.quantity,
      isLinked: hasCount || hasLength,
    };
  }),
  on(CoreTakeoffAction.updateTakeoffLength, (state, action) => {
    const hasLength = !!action.quantity;
    const hasCount = !!state.count;
    return {
      ...state,
      length: action.quantity,
      isLinked: hasLength || hasCount,
    };
  }),
  on(CoreTakeoffAction.contentLoading, CoreTakeoffAction.contentLoadingForEdit, () => ({
    ...initialMeasureState,
  })),
  on(CoreTakeoffAction.detailsLoaded, (state, action) => ({
    ...state,
    measureType: action.details.measureType,
    length: action.length,
    count: action.count,
    parallelRuns: action.parallelRuns ?? 1,
    isLinked: action.isLinked,
    isLengthAndCount: action.isLengthAndCount,
  })),
  // This action is specifically used by assembly takeoff when an assembly changes to be count, length or length + count based
  // When takeoff is not linked, the desire is to preserve the count / length value where it is still valid as
  // below:
  // - length + count > count = count value preserved
  // - length + count > length = length value preserved
  // - count > length + count = count value preserved
  // - length > length + count = length value preserved
  // When takeoff is linked we leave the values to be handled by the consumer
  // A further distinct requirement is to blank the values should the values be 0
  // Raised HON-26282 to investigate further
  on(CoreTakeoffAction.measureTypeChanged, (state, action) => {
    const newState = {
      ...state,
      isLengthAndCount: action.isLengthAndCount,
      measureType: action.measureType,
    };
    if (!state.isLinked) {
      if (action.measureType === ItemMeasureType.Length) {
        // Length + Count
        if(action.isLengthAndCount) {
          newState.count = state.count === 0 ? null : state.count;
          newState.length = state.length === 0 ? null : state.length;
        }
        else {
        // Length Only
        newState.count = null;
        }
      } else {
        // Count Only
        newState.length = null;
      }
    }

    return newState;
  })
);
