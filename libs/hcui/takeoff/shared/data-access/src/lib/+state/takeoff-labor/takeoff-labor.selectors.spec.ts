import { SHARED_TAKEOFF_FEATURE_KEY, SharedTakeoffPartialState, SharedTakeoffState } from '../shared-takeoff.reducer';
import { TakeoffLaborState, initialLaborState } from './takeoff-labor.reducer';
import * as TakeoffLaborQuery from './takeoff-labor.selectors';
import cloneDeep from 'lodash/cloneDeep';

describe('Takeoff Labor Selectors', () => {
  let storeState: SharedTakeoffPartialState;
  let laborState: TakeoffLaborState;

  beforeEach(() => {
    laborState = cloneDeep(initialLaborState);
    storeState = {
      [SHARED_TAKEOFF_FEATURE_KEY]: { labor: laborState } as SharedTakeoffState,
    };
  });

  describe('getTakeoffLabor', () => {
    it('should return the takeoff labor state', () => {
      laborState.labor = 24.77;
      laborState.laborQuantity = 1;
      laborState.laborTotal = 247.7;

      const result = TakeoffLaborQuery.getTakeoffLabor(storeState);

      expect(result).toEqual(laborState);
    });
  });
});
