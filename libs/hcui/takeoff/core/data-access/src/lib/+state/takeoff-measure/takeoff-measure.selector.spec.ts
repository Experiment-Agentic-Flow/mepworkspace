import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { cloneDeep } from 'lodash';
import { CORE_TAKEOFF_FEATURE_KEY, CoreTakeoffPartialState, CoreTakeoffState } from '../core-takeoff.reducer';
import { TakeoffMeasureState, initialMeasureState } from './takeoff-measure.reducer';
import * as TakeoffMeasureQuery from './takeoff-measure.selectors';

describe('Takeoff Measure Selectors', () => {
  let storeState: CoreTakeoffPartialState;
  let measureState: TakeoffMeasureState;

  beforeEach(() => {
    measureState = cloneDeep(initialMeasureState);
    storeState = {
      [CORE_TAKEOFF_FEATURE_KEY]: { measure: measureState } as CoreTakeoffState,
    };
  });

  describe('getTakeoffMeasureState', () => {
    it('should return the takeoff measure state', () => {
      measureState.count = 1;
      measureState.length = 0;
      measureState.measureType = ItemMeasureType.Count;
      measureState.isLinked = true;

      const result = TakeoffMeasureQuery.getTakeoffMeasureState(storeState);

      expect(result).toEqual(measureState);
    });
  });

  describe('getTakeoffMeasureDetails', () => {
    it('should return the takeoff measure details', () => {
      measureState.count = 1;
      measureState.length = 0;
      measureState.parallelRuns = 1;
      measureState.measureType = ItemMeasureType.Count;
      measureState.isLinked = true;
      measureState.isLengthAndCount = true;

      const result = TakeoffMeasureQuery.getTakeoffMeasureDetails(storeState);

      expect(result).toEqual({
        count: 1,
        length: 0,
        parallelRuns: 1,
        measureType: ItemMeasureType.Count,
        isLinked: true,
        isLengthAndCount: true,
      } as TakeoffMeasureState);
    });
  });

  describe('getIsTakeoffMeasureLinked', () => {
    it('should return the takeoff measure linked flag', () => {
      measureState.isLinked = true;

      const result = TakeoffMeasureQuery.getIsTakeoffMeasureLinked(storeState);

      expect(result).toEqual(true);
    });
  });
});
