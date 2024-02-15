import { Action } from '@ngrx/store';

import * as DistributionboardActions from './distributionboard.actions';
import { DistributionboardEntity } from './distributionboard.models';
import {
  DistributionboardState,
  initialDistributionboardState,
  distributionboardReducer,
} from './distributionboard.reducer';

describe('Distributionboard Reducer', () => {
  const createDistributionboardEntity = (id: string, name = ''): DistributionboardEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('valid Distributionboard actions', () => {
    it('loadDistributionboardSuccess should return the list of known Distributionboard', () => {
      const distributionboard = [
        createDistributionboardEntity('PRODUCT-AAA'),
        createDistributionboardEntity('PRODUCT-zzz'),
      ];
      const action = DistributionboardActions.loadDistributionboardSuccess({ distributionboard });

      const result: DistributionboardState = distributionboardReducer(initialDistributionboardState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = distributionboardReducer(initialDistributionboardState, action);

      expect(result).toBe(initialDistributionboardState);
    });
  });
});
