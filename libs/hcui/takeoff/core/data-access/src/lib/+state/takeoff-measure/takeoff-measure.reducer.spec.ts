import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import cloneDeep from 'lodash/cloneDeep';
import * as CoreTakeoffAction from '../core-takeoff.actions';
import * as TakeoffMeasureAction from './takeoff-measure.actions';
import { TakeoffMeasureState, initialMeasureState, takeoffMeasureReducer } from './takeoff-measure.reducer';
import test from 'node:test';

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

    it('should leave the isTakeoffMeasureReadOnly flag as true when the the the overall takeoff quantity becomes 0 but in edit mmode and is linked', () => {
      state.length = 0;
      state.count = 100;
      state.isTakeoffMeasureReadOnly = true;
      state.isLinked = true;
      state.isInEditMode = true;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.countUpdated({ count: 0 }));

      expect(result.isTakeoffMeasureReadOnly).toBeTrue();
    });

    it('should leave the isTakeoffMeasureReadOnly flag as true when the the the overall takeoff quantity becomes 0 but in inLinkingMode', () => {
      state.length = 0;
      state.count = 100;
      state.isTakeoffMeasureReadOnly = true;
      state.isLinked = false;
      state.isInEditMode = false;
      state.isInLinkingMode = true;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.countUpdated({ count: 0 }));

      expect(result.isTakeoffMeasureReadOnly).toBeTrue();
    });

    it('should clear the isTakeoffMeasureReadOnly flag when the the the overall takeoff quantity becomes 0,in edit mode but not linked', () => {
      state.length = 0;
      state.count = 100;
      state.isTakeoffMeasureReadOnly = true;
      state.isLinked = false;
      state.isInEditMode = true;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.countUpdated({ count: 0 }));

      expect(result.isTakeoffMeasureReadOnly).toBeFalse();
    });

    it('should clear the isTakeoffMeasureReadOnly flag when the the the overall takeoff quantity becomes 0, but not in edit mode and is linked', () => {
      state.length = 0;
      state.count = 100;
      state.isTakeoffMeasureReadOnly = true;
      state.isLinked = true;
      state.isInEditMode = false;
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

    it('should leave the isTakeoffMeasureReadOnly flag as true when the the the overall takeoff quantity becomes 0 but in edit mmode and is linked', () => {
      state.count = 0;
      state.length = 100;
      state.isTakeoffMeasureReadOnly = true;
      state.isLinked = true;
      state.isInEditMode = true;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.lengthUpdated({ length: 0 }));

      expect(result.isTakeoffMeasureReadOnly).toBeTrue();
    });

    it('should leave the isTakeoffMeasureReadOnly flag as true when the the the overall takeoff quantity becomes 0 but in linking mode', () => {
      state.count = 0;
      state.length = 100;
      state.isTakeoffMeasureReadOnly = true;
      state.isLinked = false;
      state.isInEditMode = false;
      state.isInLinkingMode = true;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.lengthUpdated({ length: 0 }));

      expect(result.isTakeoffMeasureReadOnly).toBeTrue();
    });

    it('should clear the isTakeoffMeasureReadOnly flag when the the the overall takeoff quantity becomes 0,in edit mode but not linked', () => {
      state.count = 0;
      state.length = 100;
      state.isTakeoffMeasureReadOnly = true;
      state.isLinked = false;
      state.isInEditMode = true;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.lengthUpdated({ length: 0 }));

      expect(result.isTakeoffMeasureReadOnly).toBeFalse();
    });

    it('should clear the isTakeoffMeasureReadOnly flag when the the the overall takeoff quantity becomes 0, but not in edit mode and is linked', () => {
      state.count = 0;
      state.length = 100;
      state.isTakeoffMeasureReadOnly = true;
      state.isLinked = true;
      state.isInEditMode = false;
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
    it('should update the measure type and set count and length to null only if the measure type has changed', () => {
      state.measureType = ItemMeasureType.Count;
      state.count = 10
      state.length = 5
      const result = takeoffMeasureReducer(
        state,
        TakeoffMeasureAction.measureTypeSelected({ measureType: ItemMeasureType.Length })
      );

      expect(result.measureType).toEqual(ItemMeasureType.Length);
      expect(result.count).toBeNull();
      expect(result.length).toBeNull();
    });

    it('should not update the measure type and set count and length to null if the measure type has not changed', () => {
      state.measureType = ItemMeasureType.Length;
      state.count = 10
      state.length = 5
      const result = takeoffMeasureReducer(
        state,
        TakeoffMeasureAction.measureTypeSelected({ measureType: ItemMeasureType.Length })
      );

      expect(result.measureType).toEqual(ItemMeasureType.Length);
      expect(result.count).toEqual(10)
      expect(result.length).toEqual(5);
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
      const selectedContent = { id: 'test-id' };
      const result = takeoffMeasureReducer(
        state,
        CoreTakeoffAction.contentLoadingForEdit(selectedContent)
      );

      let expectedResult = { ...initialMeasureState, isInEditMode: true };

      expect(result).toEqual(jasmine.objectContaining(expectedResult));
    });
  });

  describe('takeoffContentLoadingForLinking', () => {
    it('should set is in linking mode', () => {
      const result = takeoffMeasureReducer(
        state,
        CoreTakeoffAction.contentLoadingForLinking({ catalog: '', itemId: '' })
      );

      let expectedResult = { ...initialMeasureState, isInLinkingMode: true };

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

    [
      true,
      false
    ].forEach((testCase) => {
      it('should set isTakeoffMeasureReadOnly to the value of isLinked and set isLinked on state to the same value', () => {
        const result = takeoffMeasureReducer(
          state,
          CoreTakeoffAction.detailsLoaded({ length: 20, count: 5, details: { measureType: ItemMeasureType.Length }, isLinked: testCase } as any)
        );
       
        expect(result.isLinked).toEqual(testCase);
        expect(result.isTakeoffMeasureReadOnly).toEqual(testCase);
      });
    });
  });
});
