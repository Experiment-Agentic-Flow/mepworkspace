import { Action } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';
import { assemblyTakeoffReducer, AssemblyTakeoffState, initialState } from './assembly-takeoff.reducer';

describe('AssemblyTakeoffReducer', () => {
  let state: AssemblyTakeoffState;

  beforeEach(() => {
    state = cloneDeep(initialState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action: Action = { type: 'unknown' };

      const result = assemblyTakeoffReducer(state, action);

      expect(result).toBe(state);
    });
  });
});
