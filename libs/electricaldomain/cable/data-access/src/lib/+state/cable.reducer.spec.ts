import { Action } from '@ngrx/store';

import * as CableActions from './cable.actions';
import { CableEntity } from './cable.models';
import { CableState, initialCableState, cableReducer } from './cable.reducer';

describe('Cable Reducer', () => {

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = cableReducer(initialCableState, action);

      expect(result).toBe(initialCableState);
    });
  });
});
