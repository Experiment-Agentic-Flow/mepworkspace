import { Action } from '@ngrx/store';

import * as CableActions from './cable.actions';
import { CableEntity } from './cable.models';
import { CableState, initialCableState, cableReducer } from './cable.reducer';

describe('Cable Reducer', () => {
  const createCableEntity = (id: string, name = ''): CableEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('valid Cable actions', () => {
    it('loadCableSuccess should return the list of known Cable', () => {
      const cable = [createCableEntity('PRODUCT-AAA'), createCableEntity('PRODUCT-zzz')];
      const action = CableActions.loadCableSuccess({ cable });

      const result: CableState = cableReducer(initialCableState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = cableReducer(initialCableState, action);

      expect(result).toBe(initialCableState);
    });
  });
});
