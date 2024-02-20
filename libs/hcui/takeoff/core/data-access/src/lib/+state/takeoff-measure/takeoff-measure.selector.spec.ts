import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import cloneDeep from 'lodash/cloneDeep';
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
      measureState.isTakeoffMeasureReadOnly = true;

      const result = TakeoffMeasureQuery.getTakeoffMeasureState(storeState);

      expect(result).toEqual(measureState);
    });
  });

  describe('getTakeoffMeasureDetails', () => {
    it('should return the takeoff measure details', () => {
      measureState.count = 1;
      measureState.length = 0;
      measureState.measureType = ItemMeasureType.Count;
      measureState.isTakeoffMeasureReadOnly = true;

      const result = TakeoffMeasureQuery.getTakeoffMeasureDetails(storeState);

      expect(result).toEqual({
        count: 1,
        length: 0,
        measureType: ItemMeasureType.Count,
        isInEditMode: false,
        isLinked: false,
        isInLinkingMode: false,
      } as TakeoffMeasureState);
    });
  });

  describe('getTakeoffMeasureTypeReadOnly', () => {
    it('should return the takeoff measure type readonly flag', () => {
      measureState.isTakeoffMeasureReadOnly = true;

      const result = TakeoffMeasureQuery.getIsTakeoffMeasureReadOnly(storeState);

      expect(result).toEqual(true);
    });
  });

  describe('getIsInEditMode', () => {
    it('should return the takeoff measure edit mode flag', () => {
      measureState.isInEditMode = true;

      const result = TakeoffMeasureQuery.getIsInEditMode(storeState);

      expect(result).toEqual(true);
    });
  });

  describe('getIsMeasureNotEditable', () => {
    [
      { isTakeoffMeasureReadOnly: true, isInEditMode: true, isInLinkingMode: true, expected: true },
      { isTakeoffMeasureReadOnly: true, isInEditMode: true, isInLinkingMode: false, expected: true },
      { isTakeoffMeasureReadOnly: true, isInEditMode: false, isInLinkingMode: true, expected: true },
      { isTakeoffMeasureReadOnly: false, isInEditMode: true, isInLinkingMode: true, expected: false },
      //{ isTakeoffMeasureReadOnly: false, isInEditMode: false, isInLinkingMode: false, expected: false },
    ].forEach((test) => {
   // describe('isTakeoffMeasureReadOnly is true', () => {
      it(`should return ${test.expected} if isTakeoffMeasureReadOnly is ${test.isTakeoffMeasureReadOnly} 
      and isInEditMode is ${test.isInEditMode} and isInLinkingMode is ${test.isInLinkingMode}`, () => {
        const measureState = cloneDeep(initialMeasureState);
        const storeState = {
          [CORE_TAKEOFF_FEATURE_KEY]: { measure: measureState } as CoreTakeoffState,
        };
        measureState.isTakeoffMeasureReadOnly = test.isTakeoffMeasureReadOnly;
        measureState.isInEditMode = test.isInEditMode;
        measureState.isInLinkingMode = test.isInLinkingMode;

        const result = TakeoffMeasureQuery.getIsMeasureNotEditable(storeState);

        expect(result).toEqual(test.expected);
      });
    });
  });
});
