import { Action } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';
import * as TakeoffSizeAction from '../takeoff-size/takeoff-size.actions';
import { TakeoffSizeState, initialSizeState, takeoffSizeReducer } from './takeoff-size.reducer';

describe('TakeoffSizeReducer', () => {
  let initialState: TakeoffSizeState;

  beforeEach(() => {
    initialState = cloneDeep(initialSizeState);
  });

  describe('Unknown action', () => {
    it('should return the previous state', () => {
      const action: Action = { type: '' };

      const result = takeoffSizeReducer(initialState, action);

      expect(result).toEqual(initialState);
    });
  });

  it('takeoffFirstSizeUpdated should return first action size', () => {
    initialState.firstSize = '100';
    const state = Object.freeze({ ...initialState });
    const result = takeoffSizeReducer(state, TakeoffSizeAction.takeoffFirstSizeUpdated({ size: '123' }));

    expect(result.firstSize).toEqual('123');
  });

  it('takeoffSecondSizeUpdated should return second action size', () => {
    initialState.secondSize = '100';
    const state = Object.freeze({ ...initialState });
    const result = takeoffSizeReducer(state, TakeoffSizeAction.takeoffSecondSizeUpdated({ size: '123' }));

    expect(result.secondSize).toEqual('123');
  });

  it('takeoffThirdSizeUpdated should return third action size', () => {
    initialState.thirdSize = '100';
    const state = Object.freeze({ ...initialState });
    const result = takeoffSizeReducer(state, TakeoffSizeAction.takeoffThirdSizeUpdated({ size: '123' }));

    expect(result.thirdSize).toEqual('123');
  });
});
