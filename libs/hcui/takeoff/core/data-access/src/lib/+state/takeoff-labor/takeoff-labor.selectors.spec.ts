import { CORE_TAKEOFF_FEATURE_KEY, CoreTakeoffPartialState, CoreTakeoffState } from '../core-takeoff.reducer';
import { TakeoffLaborState, initialLaborState } from './takeoff-labor.reducer';
import * as TakeoffLaborQuery from './takeoff-labor.selectors';
import cloneDeep from 'lodash/cloneDeep';

describe('Takeoff Labor Selectors', () => {
  let storeState: CoreTakeoffPartialState;
  let laborState: TakeoffLaborState;

  beforeEach(() => {
    laborState = cloneDeep(initialLaborState);
    storeState = {
      [CORE_TAKEOFF_FEATURE_KEY]: { labor: laborState } as CoreTakeoffState,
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
