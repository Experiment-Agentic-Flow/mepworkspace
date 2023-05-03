import { Action } from '@ngrx/store';

import * as FmsconnectActions from './fmsconnect.actions';
import { FmsconnectEntity } from './fmsconnect.models';
import { FmsconnectState, initialFmsconnectState, fmsconnectReducer } from './fmsconnect.reducer';

describe('Fmsconnect Reducer', () => {
  const createFmsconnectEntity = (id: string, name = ''): FmsconnectEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('valid Fmsconnect actions', () => {
    it('loadFmsconnectSuccess should return the list of known Fmsconnect', () => {
      const fmsconnect = [createFmsconnectEntity('PRODUCT-AAA'), createFmsconnectEntity('PRODUCT-zzz')];
      const action = FmsconnectActions.loadFmsconnectSuccess({ fmsconnect });

      const result: FmsconnectState = fmsconnectReducer(initialFmsconnectState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = fmsconnectReducer(initialFmsconnectState, action);

      expect(result).toBe(initialFmsconnectState);
    });
  });
});
