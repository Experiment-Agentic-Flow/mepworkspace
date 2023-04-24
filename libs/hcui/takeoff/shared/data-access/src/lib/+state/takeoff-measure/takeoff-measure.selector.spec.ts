import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import cloneDeep from 'lodash/cloneDeep';
import { SHARED_TAKEOFF_FEATURE_KEY, SharedTakeoffPartialState, SharedTakeoffState } from '../shared-takeoff.reducer';
import { TakeoffMeasureState, initialMeasureState } from './takeoff-measure.reducer';
import * as TakeoffMeasureQuery from './takeoff-measure.selectors';

describe('Takeoff Measure Selectors', () => {
  let storeState: SharedTakeoffPartialState;
  let measureState: TakeoffMeasureState;

  beforeEach(() => {
    measureState = cloneDeep(initialMeasureState);
    storeState = {
      [SHARED_TAKEOFF_FEATURE_KEY]: { measure: measureState } as SharedTakeoffState,
    };
  });

  describe('getTakeoffMeasureState', () => {
    it('should return the takeoff measure state', () => {
      measureState.count = 1;
      measureState.length = 0;
      measureState.measureType = ItemMeasureType.Count;
      measureState.isTakeoffMeasureTypeReadOnly = true;

      const result = TakeoffMeasureQuery.getTakeoffMeasureState(storeState);

      expect(result).toEqual(measureState);
    });
  });

  describe('getTakeoffMeasureDetails', () => {
   it('should return the takeoff measure details', () => {
      measureState.count = 1;
      measureState.length = 0;
      measureState.measureType = ItemMeasureType.Count;
      measureState.isTakeoffMeasureTypeReadOnly = true;

      const result = TakeoffMeasureQuery.getTakeoffMeasureDetails(storeState);

      expect(result).toEqual({
        count: 1,
        length: 0,
        measureType: ItemMeasureType.Count,
      });
    });
  });

  describe('getTakeoffMeasureTypeReadOnly', () => {
    it('should return the takeoff measure type readonly flag', () => {
      measureState.isTakeoffMeasureTypeReadOnly = true;

      const result = TakeoffMeasureQuery.getIsTakeoffMeasureTypeReadOnly(storeState);

      expect(result).toEqual(true);
    });
  });
});
