import { Action } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';
import { hvacTakeoffReducer, HvacTakeoffState, initialState } from './hvac-takeoff.reducer';
import * as HvacTakeoffAction from './hvac-takeoff.actions';

describe('HvacTakeoffReducer', () => {
  let state: HvacTakeoffState;

  beforeEach(() => {
    state = cloneDeep(initialState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action: Action = { type: 'unknown' };

      const result = hvacTakeoffReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('contentSelected', () => {
    it('should set the catalog the content originates from', () => {
      const contentCatalog = 'catalog';
      const result = hvacTakeoffReducer(
        state,
        HvacTakeoffAction.contentSelected({contentItem: <any>{ catalog: contentCatalog, itemId: '' }})
      );

      expect(result.contentItem.catalog).toEqual(contentCatalog);
    });
  });
});
