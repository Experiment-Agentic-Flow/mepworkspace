import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { cloneDeep } from 'lodash';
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

    it('should reset the isLinked flag', () => {
      state.isLinked = true;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.countCleared());

      expect(result.isLinked).toEqual(false);
    });
  });

  describe('countUpdated', () => {
    it('should update the count value', () => {
      state.count = 100;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.countUpdated({ quantity: 200 }));

      expect(result.count).toBe(200);
    });
  });

  describe('lengthCleared', () => {
    it('should clear the length', () => {
      state.length = 100;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.lengthCleared());

      expect(result.length).toBeNull();
    });

    it('should reset the isLinked flag', () => {
      state.isLinked = true;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.lengthCleared());

      expect(result.isLinked).toEqual(false);
    });
  });

  describe('lengthUpdated', () => {
    it('should update the length value', () => {
      state.length = 100;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.lengthUpdated({ quantity: 200 }));

      expect(result.length).toBe(200);
    });
  });

  describe('parallelRunsUpdated', () => {
    it('should update the parallel runs value', () => {
      state.parallelRuns = 1;
      const result = takeoffMeasureReducer(state, TakeoffMeasureAction.parallelRunsUpdated({ parallelRuns: 3 }));

      expect(result.parallelRuns).toBe(3);
    });
  });

  describe('measureTypeSelected', () => {
    it('should update the measure type and set count and length to null only if the measure type has changed', () => {
      state.measureType = ItemMeasureType.Count;
      state.count = 10;
      state.length = 5;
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
      state.count = 10;
      state.length = 5;
      const result = takeoffMeasureReducer(
        state,
        TakeoffMeasureAction.measureTypeSelected({ measureType: ItemMeasureType.Length })
      );

      expect(result.measureType).toEqual(ItemMeasureType.Length);
      expect(result.count).toEqual(10);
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

    it('should update isLengthAndCount', () => {
      const result = takeoffMeasureReducer(
        state,
        CoreTakeoffAction.measureTypeChanged({
          measureType: ItemMeasureType.Length,
          isLengthAndCount: true,
        })
      );
      expect(result.isLengthAndCount).toEqual(true);
    });

    describe('UnLinked', () => {
      describe('Length changed to count', () => {
        it('should clear the length', () => {
          state.length = 1;
          const result = takeoffMeasureReducer(
            state,
            CoreTakeoffAction.measureTypeChanged({ measureType: ItemMeasureType.Count })
          );

          expect(result.length).toBeNull();
        });
      });

      describe('Count changed to length', () => {
        it('should clear the count', () => {
          state.count = 1;
          const result = takeoffMeasureReducer(
            state,
            CoreTakeoffAction.measureTypeChanged({ measureType: ItemMeasureType.Length })
          );

          expect(result.count).toBeNull();
        });
      });

      describe('Count changed to Length + isLengthAndCount (LnC)', () => {
        it('should maintain the current count value when the existing count value is >0', () => {
          state.count = 1;
          const result = takeoffMeasureReducer(
            state,
            CoreTakeoffAction.measureTypeChanged({
              measureType: ItemMeasureType.Length,
              isLengthAndCount: true,
            })
          );

          expect(result.count).toEqual(1);
        });

        it('should NOT maintain the current count value when the existing count value is 0', () => {
          state.count = 0;
          const result = takeoffMeasureReducer(
            state,
            CoreTakeoffAction.measureTypeChanged({
              measureType: ItemMeasureType.Length,
              isLengthAndCount: true,
            })
          );

          expect(result.count).toBeNull();
        });

        it('should clear the length value when the existing length value is 0', () => {
          state.length = 0;
          const result = takeoffMeasureReducer(
            state,
            CoreTakeoffAction.measureTypeChanged({
              measureType: ItemMeasureType.Length,
              isLengthAndCount: true,
            })
          );

          expect(result.length).toBeNull();
        });
      });

      describe('Length changed to Length + isLengthAndCount (LnC)', () => {
        it('should maintain the current length value when the existing length value is >0', () => {
          state.length = 1;
          const result = takeoffMeasureReducer(
            state,
            CoreTakeoffAction.measureTypeChanged({
              measureType: ItemMeasureType.Length,
              isLengthAndCount: true,
            })
          );

          expect(result.length).toEqual(1);
        });
      });
    });
  });

  describe('updateTakeoffCount', () => {
    it('should flag the measure as being linked', () => {
      const result = takeoffMeasureReducer(state, CoreTakeoffAction.updateTakeoffCount({ quantity: 1 }));

      expect(result.isLinked).toEqual(true);
    });

    it('should update the count', () => {
      const result = takeoffMeasureReducer(state, CoreTakeoffAction.updateTakeoffCount({ quantity: 1 }));

      expect(result.count).toEqual(1);
    });

    it('should NOT update the count when the measureType is length and isLengthAndCount is false', () => {
      state.count = 0;
      state.measureType = ItemMeasureType.Length;
      const result = takeoffMeasureReducer(state, CoreTakeoffAction.updateTakeoffCount({ quantity: 1 }));

      expect(result.count).toEqual(0);
    });

    it('should clear the isLinked flag when the the the overall takeoff quantity becomes 0', () => {
      state.length = 0;
      state.count = 100;
      state.isLinked = true;
      const result = takeoffMeasureReducer(state, CoreTakeoffAction.updateTakeoffCount({ quantity: 0 }));

      expect(result.isLinked).toEqual(false);
    });

    [
      { count: 0, length: 1 },
      { count: 1, length: 0 },
    ].forEach((testCase) => {
      it('should NOT clear the isLinked flag while the overall takeoff quantity is still > 0', () => {
        state.length = testCase.length;
        state.isLinked = true;
        const result = takeoffMeasureReducer(state, CoreTakeoffAction.updateTakeoffCount({ quantity: testCase.count }));

        expect(result.isLinked).toEqual(true);
      });
    });
  });

  describe('updateTakeoffLength', () => {
    it('should flag the measure as being linked', () => {
      const result = takeoffMeasureReducer(state, CoreTakeoffAction.updateTakeoffCount({ quantity: 1 }));

      expect(result.isLinked).toEqual(true);
    });

    it('should clear the isLinked flag when the the the overall takeoff quantity becomes 0', () => {
      state.count = 0;
      state.length = 100;
      state.isLinked = true;
      const result = takeoffMeasureReducer(state, CoreTakeoffAction.updateTakeoffLength({ quantity: 0 }));

      expect(result.isLinked).toEqual(false);
    });

    [
      { count: 0, length: 1 },
      { count: 1, length: 0 },
    ].forEach((testCase) => {
      it('should NOT clear the isLinked flag while the overall takeoff quantity is > 0', () => {
        state.count = testCase.count;
        state.isLinked = true;
        const result = takeoffMeasureReducer(
          state,
          CoreTakeoffAction.updateTakeoffLength({ quantity: testCase.length })
        );

        expect(result.isLinked).toEqual(true);
      });
    });
  });

  describe('takeoffContentLoading', () => {
    it('should reset the measure state', () => {
      const result = takeoffMeasureReducer(state, CoreTakeoffAction.contentLoading({ catalog: '', itemId: '' }));

      expect(result).toEqual(initialMeasureState);
    });
  });

  describe('takeoffDetailsLoaded', () => {
    it('should update the measure type', () => {
      const result = takeoffMeasureReducer(
        state,
        CoreTakeoffAction.detailsLoaded({ details: { measureType: ItemMeasureType.Length } } as any)
      );

      expect(result.measureType).toEqual(ItemMeasureType.Length);
    });

    it('should update the measure length and count', () => {
      const result = takeoffMeasureReducer(
        state,
        CoreTakeoffAction.detailsLoaded({ length: 20, count: 5, details: {} } as any)
      );

      expect(result.length).toBe(20);
      expect(result.count).toBe(5);
    });

    it('should update the parallel runs value', () => {
      const result = takeoffMeasureReducer(
        state,
        CoreTakeoffAction.detailsLoaded({ parallelRuns: 4, details: { measureType: ItemMeasureType.Count } } as any)
      );

      expect(result.parallelRuns).toBe(4);
    });

    it('should default the parallel runs value to 1 when not provided', () => {
      state.parallelRuns = 8;
      const result = takeoffMeasureReducer(
        state,
        CoreTakeoffAction.detailsLoaded({ details: { measureType: ItemMeasureType.Count } } as any)
      );

      expect(result.parallelRuns).toBe(1);
    });

    it('should update isLengthAndCount', () => {
      const result = takeoffMeasureReducer(
        state,
        CoreTakeoffAction.detailsLoaded({
          isLengthAndCount: true,
          details: { measureType: ItemMeasureType.Length },
        } as any)
      );
      expect(result.isLengthAndCount).toEqual(true);
    });
  });
});
