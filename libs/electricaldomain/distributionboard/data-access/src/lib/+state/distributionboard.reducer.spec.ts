import { Action } from '@ngrx/store';

import * as DistributionboardActions from './distributionboard.actions';
import { DistributionBoardEntity } from './distributionboard.models';
import {
  DistributionBoardState,
  initialDistributionBoardState,
  distributionBoardReducer,
} from './distributionboard.reducer';

describe('DistributionBoard Reducer', () => {

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = distributionBoardReducer(initialDistributionBoardState, action);

      expect(result).toBe(initialDistributionBoardState);
    });
  });
});
