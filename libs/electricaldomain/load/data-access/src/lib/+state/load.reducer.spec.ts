import { Action } from '@ngrx/store';

import * as LoadActions from './load.actions';
import { LoadEntity } from './load.models';
import { LoadState, initialLoadState, loadReducer } from './load.reducer';
import { ApplyResponse } from '../../../../../common/data-access/src/lib/common.models';

describe('Load Reducer', () => {
  

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = loadReducer(initialLoadState, action);

      expect(result).toBe(initialLoadState);
    });
  });

  
})
