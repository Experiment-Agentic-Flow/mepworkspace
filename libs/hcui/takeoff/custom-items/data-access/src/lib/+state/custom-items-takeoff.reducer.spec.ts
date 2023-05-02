import { Action } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';
import { CustomItemsTakeoffState, customItemsTakeoffReducer, initialState } from './custom-items-takeoff.reducer';

describe('HvacTakeoffReducer', () => {
  let state: CustomItemsTakeoffState;

  beforeEach(() => {
    state = cloneDeep(initialState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action: Action = { type: 'unknown' };

      const result = customItemsTakeoffReducer(state, action);

      expect(result).toBe(state);
    });
  });
});
