import * as TakeoffAction from '../takeoff.actions';
import { TakeoffDetailState, initialDetailState, takeoffDetailReducer } from './takeoff-item-detail.reducer';
import cloneDeep from 'lodash/cloneDeep';

describe('TakeoffDetailReducer', () => {
  let state: TakeoffDetailState;

  beforeEach(() => {
    state = cloneDeep(initialDetailState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = takeoffDetailReducer(state, action);
      expect(result).toBe(state);
    });
  });

});
