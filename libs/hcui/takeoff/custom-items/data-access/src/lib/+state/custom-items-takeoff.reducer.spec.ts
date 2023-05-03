import { Action } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import { CustomItemsTakeoffState, customItemsTakeoffReducer, initialState } from './custom-items-takeoff.reducer';

describe('CustomItemsTakeoffReducer', () => {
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

  describe('contentSelected', () => {
    it('should set the catalog the current content being taken off originates from', () => {
      const contentCatalog = 'catalog';
      const result = customItemsTakeoffReducer(
        state,
        CustomItemsTakeoffAction.customItemSelected({ catalog: contentCatalog, itemId: '' })
      );

      expect(result.contentCatalog).toEqual(contentCatalog);
    });
  });
});
