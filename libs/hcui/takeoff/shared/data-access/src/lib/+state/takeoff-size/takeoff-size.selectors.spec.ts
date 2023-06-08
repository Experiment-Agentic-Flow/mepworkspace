import cloneDeep from 'lodash/cloneDeep';
import { SHARED_TAKEOFF_FEATURE_KEY, SharedTakeoffPartialState, SharedTakeoffState } from '../shared-takeoff.reducer';
import { TakeoffSizeState, initialSizeState } from './takeoff-size.reducer';
import * as TakeoffSizeQuery from './takeoff-size.selectors';

describe('Takeoff Size Selectors', () => {
  let storeState: SharedTakeoffPartialState;
  let sizeState: TakeoffSizeState;

  beforeEach(() => {
    sizeState = cloneDeep(initialSizeState);
    storeState = {
      [SHARED_TAKEOFF_FEATURE_KEY]: { size: sizeState } as SharedTakeoffState,
    };
  });

  describe('getTakeoffSize', () => {
    it('should return the current takeoff size state value', () => {
      sizeState.firstSize = '20 cm';
      sizeState.secondSize = '14';
      sizeState.thirdSize = '10cm';

      const result = TakeoffSizeQuery.getTakeoffSize(storeState);

      expect(result).toEqual(sizeState);
    });
  });
});
