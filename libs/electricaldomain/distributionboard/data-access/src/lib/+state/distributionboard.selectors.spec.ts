import { DistributionBoardEntity } from './distributionboard.models';
import {
  DistributionBoardState,
  DistributionBoardPartialState,
  initialDistributionBoardState,
} from './distributionboard.reducer';
import * as DistributionboardSelectors from './distributionboard.selectors';

describe('Distributionboard Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  
  let state: DistributionBoardPartialState;

  beforeEach(() => {
    state = {
      db: { ...initialDistributionBoardState, loaded: true }
    };
  });
 
  it('isLoaded() should return the current "loaded" status', () => {
    const result = DistributionboardSelectors.isLoaded(state);

    expect(result).toBe(true);
  });
});
