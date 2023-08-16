import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import cloneDeep from 'lodash/cloneDeep';
import * as SharedTakeoffAction from '../shared-takeoff.actions';
import * as TakeoffMeasureAction from './takeoff-measure.actions';
import { TakeoffMeasureState, initialMeasureState, takeoffMeasureReducer } from './takeoff-measure.reducer';

describe('TakeoffMeasureReducer', () => {
  let state: TakeoffMeasureState;

  beforeEach(() => {
    state = cloneDeep(initialMeasureState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = takeoffMeasureReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('takeoffCountCleared', () => {
    it('should clear the count value', () => {
      state.count = 100;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.takeoffCountCleared());

      expect(result.count).toBeNull();
    });

    it('should reset the isTakeoffMeasureTypeReadOnly flag', () => {
      state.isTakeoffMeasureTypeReadOnly = true;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.takeoffCountCleared());

      expect(result.isTakeoffMeasureTypeReadOnly).toBeFalse();
    });
  });

  describe('takeoffCountUpdated', () => {
    it('should update the count value', () => {
      state.count = 100;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.takeoffCountUpdated({ count: 200 }));

      expect(result.count).toBe(200);
    });

    it('should clear the isTakeoffMeasureTypeReadOnly flag when the the the overall takeoff quantity becomes 0', () => {
      state.length = 0;
      state.count = 100;
      state.isTakeoffMeasureTypeReadOnly = true;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.takeoffCountUpdated({ count: 0 }));

      expect(result.isTakeoffMeasureTypeReadOnly).toBeFalse();
    });

    [
      { count: 0, length: 1 },
      { count: 1, length: 0 },
    ].forEach((testCase) => {
      it('should NOT clear the isTakeoffMeasureTypeReadOnly flag while the overall takeoff quantity is > 0', () => {
        state.length = testCase.length;
        state.isTakeoffMeasureTypeReadOnly = true;
        const result = takeoffMeasureReducer(
          state,
          TakeoffMeasureAction.takeoffCountUpdated({ count: testCase.count })
        );

        expect(result.isTakeoffMeasureTypeReadOnly).toBeTrue();
      });
    });
  });

  describe('takeoffLengthCleared', () => {
    it('should clear the length', () => {
      state.length = 100;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.takeoffLengthCleared());

      expect(result.length).toBeNull();
    });

    it('should reset the isTakeoffMeasureTypeReadOnly flag', () => {
      state.isTakeoffMeasureTypeReadOnly = true;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.takeoffLengthCleared());

      expect(result.isTakeoffMeasureTypeReadOnly).toBeFalse();
    });
  });

  describe('takeoffLengthUpdated', () => {
    it('should update the length value', () => {
      state.length = 100;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.takeoffLengthUpdated({ length: 200 }));

      expect(result.length).toBe(200);
    });

    it('should clear the isTakeoffMeasureTypeReadOnly flag when the the the overall takeoff quantity becomes 0', () => {
      state.count = 0;
      state.length = 100;
      state.isTakeoffMeasureTypeReadOnly = true;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.takeoffLengthUpdated({ length: 0 }));

      expect(result.isTakeoffMeasureTypeReadOnly).toBeFalse();
    });

    [
      { count: 0, length: 1 },
      { count: 1, length: 0 },
    ].forEach((testCase) => {
      it('should NOT clear the isTakeoffMeasureTypeReadOnly flag while the overall takeoff quantity is > 0', () => {
        state.count = testCase.count;
        state.isTakeoffMeasureTypeReadOnly = true;
        const result = takeoffMeasureReducer(
          state,
          TakeoffMeasureAction.takeoffLengthUpdated({ length: testCase.length })
        );

        expect(result.isTakeoffMeasureTypeReadOnly).toBeTrue();
      });
    });
  });

  describe('measureTypeSelected', () => {
    it('should update the measure type', () => {
      const result = takeoffMeasureReducer(
        state,
        TakeoffMeasureAction.measureTypeSelected({ measureType: ItemMeasureType.Length })
      );

      expect(result.measureType).toEqual(ItemMeasureType.Length);
    });
  });

  describe('measureTypeChanged', () => {
    it('should update the measure type', () => {
      const result = takeoffMeasureReducer(
        state,
        SharedTakeoffAction.measureTypeChanged({ measureType: ItemMeasureType.Length })
      );

      expect(result.measureType).toEqual(ItemMeasureType.Length);
    });
  });

  describe('updateTakeoffCount', () => {
    it('should flag the measure type as readonly', () => {
      const result = takeoffMeasureReducer(state, SharedTakeoffAction.updateTakeoffCount({ quantity: 0 }));

      expect(result.isTakeoffMeasureTypeReadOnly).toBeTrue();
    });
  });

  describe('updateTakeoffLength', () => {
    it('should flag the measure type as readonly', () => {
      const result = takeoffMeasureReducer(state, SharedTakeoffAction.updateTakeoffLength({ quantity: 0 }));

      expect(result.isTakeoffMeasureTypeReadOnly).toBeTrue();
    });
  });

  describe('takeoffContentLoading', () => {
    it('should reset the measure state', () => {
      const result = takeoffMeasureReducer(
        state,
        SharedTakeoffAction.takeoffContentLoading({ catalog: '', itemId: '' })
      );

      expect(result).toEqual(initialMeasureState);
    });
  });

  describe('takeoffDetailsLoaded', () => {
    it('should update the measure type', () => {
      const result = takeoffMeasureReducer(
        state,
        SharedTakeoffAction.takeoffDetailsLoaded({ details: { measureType: ItemMeasureType.Length } } as any)
      );

      expect(result.measureType).toEqual(ItemMeasureType.Length);
    });
  });
});
