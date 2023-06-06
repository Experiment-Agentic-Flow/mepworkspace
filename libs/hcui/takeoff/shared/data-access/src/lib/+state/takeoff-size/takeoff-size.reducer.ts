import { TakeoffSize } from '@hcworkspace/hcui/takeoff/shared/model';
import { createReducer, on } from '@ngrx/store';
import * as TakeoffSizeActions from './takeoff-size.actions';

export interface TakeoffSizeState extends TakeoffSize {}

export const initialSizeState: TakeoffSizeState = {
  firstSize: null,
  secondSize: null,
  thirdSize: null,
};

export const takeoffSizeReducer = createReducer<TakeoffSizeState>(
  initialSizeState,
  on(TakeoffSizeActions.takeoffFirstSizeUpdated, (state, action) => ({
    ...state,
    firstSize: action.size,
  })),
  on(TakeoffSizeActions.takeoffSecondSizeUpdated, (state, action) => ({
    ...state,
    secondSize: action.size,
  })),
  on(TakeoffSizeActions.takeoffThirdSizeUpdated, (state, action) => ({
    ...state,
    thirdSize: action.size,
  }))
);
