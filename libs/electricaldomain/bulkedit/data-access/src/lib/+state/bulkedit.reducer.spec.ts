import { Action } from '@ngrx/store';

import * as BulkEditActions from './bulkedit.actions';
import { BulkEditEntity } from './bulkedit.models';
import { BulkEditState, initialBulkEditState, bulkEditReducer } from './bulkedit.reducer';

describe('BulkEdit Reducer', () => {
  const createBulkEditEntity = (id: string, name = ''): BulkEditEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('valid BulkEdit actions', () => {
    it('loadBulkEditSuccess should return the list of known BulkEdit', () => {
      const bulkEdit = [createBulkEditEntity('PRODUCT-AAA'), createBulkEditEntity('PRODUCT-zzz')];
      const action = BulkEditActions.loadBulkEditSuccess({ bulkEdit });

      const result: BulkEditState = bulkEditReducer(initialBulkEditState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = bulkEditReducer(initialBulkEditState, action);

      expect(result).toBe(initialBulkEditState);
    });
  });
});
