import { Action } from '@ngrx/store';

import * as SupplyActions from './supply.actions';
import { SupplyEntity } from './supply.models';
import { SupplyState, initialSupplyState, supplyReducer } from './supply.reducer';

describe('Supply Reducer', () => {
  const createSupplyEntity = (id: string, name = '', prjId = ''): SupplyEntity => ({
    supplyId: id,
    projectId: prjId,
    name: name || `name-${id}`,
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = supplyReducer(initialSupplyState, action);

      expect(result).toBe(initialSupplyState);
    });
  });
});
