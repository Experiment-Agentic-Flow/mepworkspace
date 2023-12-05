import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import cloneDeep from 'lodash/cloneDeep';
import * as CoreTakeoffAction from '../core-takeoff.actions';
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

  describe('countCleared', () => {
    it('should clear the count value', () => {
      state.count = 100;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.countCleared());

      expect(result.count).toBeNull();
    });

    it('should reset the isTakeoffMeasureReadOnly flag', () => {
      state.isTakeoffMeasureReadOnly = true;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.countCleared());

      expect(result.isTakeoffMeasureReadOnly).toBeFalse();
    });
  });

  describe('countUpdated', () => {
    it('should update the count value', () => {
      state.count = 100;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.countUpdated({ count: 200 }));

      expect(result.count).toBe(200);
    });

    it('should clear the isTakeoffMeasureReadOnly flag when the the the overall takeoff quantity becomes 0', () => {
      state.length = 0;
      state.count = 100;
      state.isTakeoffMeasureReadOnly = true;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.countUpdated({ count: 0 }));

      expect(result.isTakeoffMeasureReadOnly).toBeFalse();
    });

    [
      { count: 0, length: 1 },
      { count: 1, length: 0 },
    ].forEach((testCase) => {
      it('should NOT clear the isTakeoffMeasureReadOnly flag while the overall takeoff quantity is > 0', () => {
        state.length = testCase.length;
        state.isTakeoffMeasureReadOnly = true;
        const result = takeoffMeasureReducer(
          state,
          TakeoffMeasureAction.countUpdated({ count: testCase.count })
        );

        expect(result.isTakeoffMeasureReadOnly).toBeTrue();
      });
    });
  });

  describe('lengthCleared', () => {
    it('should clear the length', () => {
      state.length = 100;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.lengthCleared());

      expect(result.length).toBeNull();
    });

    it('should reset the isTakeoffMeasureReadOnly flag', () => {
      state.isTakeoffMeasureReadOnly = true;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.lengthCleared());

      expect(result.isTakeoffMeasureReadOnly).toBeFalse();
    });
  });

  describe('lengthUpdated', () => {
    it('should update the length value', () => {
      state.length = 100;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.lengthUpdated({ length: 200 }));

      expect(result.length).toBe(200);
    });

    it('should clear the isTakeoffMeasureReadOnly flag when the the the overall takeoff quantity becomes 0', () => {
      state.count = 0;
      state.length = 100;
      state.isTakeoffMeasureReadOnly = true;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.lengthUpdated({ length: 0 }));

      expect(result.isTakeoffMeasureReadOnly).toBeFalse();
    });

    [
      { count: 0, length: 1 },
      { count: 1, length: 0 },
    ].forEach((testCase) => {
      it('should NOT clear the isTakeoffMeasureReadOnly flag while the overall takeoff quantity is > 0', () => {
        state.count = testCase.count;
        state.isTakeoffMeasureReadOnly = true;
        const result = takeoffMeasureReducer(
          state,
          TakeoffMeasureAction.lengthUpdated({ length: testCase.length })
        );

        expect(result.isTakeoffMeasureReadOnly).toBeTrue();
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
        CoreTakeoffAction.measureTypeChanged({ measureType: ItemMeasureType.Length })
      );

      expect(result.measureType).toEqual(ItemMeasureType.Length);
    });
  });

  describe('updateTakeoffCount', () => {
    it('should flag the measure type as readonly', () => {
      const result = takeoffMeasureReducer(state, CoreTakeoffAction.updateTakeoffCount({ quantity: 0 }));

      expect(result.isTakeoffMeasureReadOnly).toBeTrue();
    });
  });

  describe('updateTakeoffLength', () => {
    it('should flag the measure type as readonly', () => {
      const result = takeoffMeasureReducer(state, CoreTakeoffAction.updateTakeoffLength({ quantity: 0 }));

      expect(result.isTakeoffMeasureReadOnly).toBeTrue();
    });
  });

  describe('takeoffContentLoading', () => {
    it('should reset the measure state', () => {
      const result = takeoffMeasureReducer(
        state,
        CoreTakeoffAction.contentLoading({ catalog: '', itemId: '' })
      );

      expect(result).toEqual(initialMeasureState);
    });
  });

  describe('takeoffContentLoadingForEdit', () => {
    it('should set edit mode', () => {
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
      const result = takeoffMeasureReducer(
        state,
        CoreTakeoffAction.contentLoadingForEdit(selectedContent)
      );

      let expectedResult = { ...initialMeasureState, isInEditMode: true };

      expect(result).toEqual(jasmine.objectContaining(expectedResult));
    });
  });

  describe('takeoffDetailsLoaded', () => {
    it('should update the measure type without length and count', () => {
      const result = takeoffMeasureReducer(
        state,
        CoreTakeoffAction.detailsLoaded({ details: { measureType: ItemMeasureType.Length } } as any)
      );

      expect(result.length).toBeFalsy();
      expect(result.count).toBeFalsy();
      expect(result.measureType).toEqual(ItemMeasureType.Length);
    });

    it('should update the measure type with length and count', () => {
      const result = takeoffMeasureReducer(
        state,
        CoreTakeoffAction.detailsLoaded({ length: 20, count: 5, details: { measureType: ItemMeasureType.Length } } as any)
      );

      expect(result.length).toBe(20);
      expect(result.count).toBe(5);
      expect(result.measureType).toEqual(ItemMeasureType.Length);
    });
  });
});
