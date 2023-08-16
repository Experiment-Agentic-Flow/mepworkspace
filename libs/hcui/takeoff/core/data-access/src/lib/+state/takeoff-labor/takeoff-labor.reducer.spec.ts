import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as SharedTakeoffAction from '../shared-takeoff.actions';
import * as TakeoffMeasureAction from '../takeoff-measure/takeoff-measure.actions';
import * as TakeoffLaborAction from '../takeoff-labor/takeoff-labor.actions';
import { TakeoffLaborState, initialLaborState, takeoffLaborReducer } from './takeoff-labor.reducer';
import cloneDeep from 'lodash/cloneDeep';

describe('TakeoffLaborReducer', () => {
  let state: TakeoffLaborState;

  beforeEach(() => {
    state = cloneDeep(initialLaborState);
  });

  describe('Unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = takeoffLaborReducer(state, action);

      expect(result).toEqual(state);
    });
  });

  describe('measureTypeSelected', () => {
    it('should zero the labor total', () => {
      state.laborTotal = 100;
      const result = takeoffLaborReducer(
        state,
        TakeoffMeasureAction.measureTypeSelected({ measureType: ItemMeasureType.Count })
      );

      expect(result.laborTotal).toEqual(0);
    });
  });

  describe('takeoffCountCleared', () => {
    it('should zero the price total', () => {
      const result = takeoffLaborReducer(state, TakeoffMeasureAction.takeoffCountCleared());

      expect(result.laborTotal).toEqual(0);
    });
  });

  describe('takeoffLengthCleared', () => {
    it('should zero the price total', () => {
      const result = takeoffLaborReducer(state, TakeoffMeasureAction.takeoffLengthCleared());

      expect(result.laborTotal).toEqual(0);
    });
  });

  describe('takeoffLaborCalculated', () => {
    it('should set the calculated labor total', () => {
      const result = takeoffLaborReducer(state, SharedTakeoffAction.takeoffLaborCalculated({ laborTotal: 100 }));

      expect(result.laborTotal).toEqual(100);
    });
  });

  describe('takeoffLaborLoaded', () => {
    it('should set the loaded labor details and initialize the total as 0', () => {
      const result = takeoffLaborReducer(
        state,
        SharedTakeoffAction.takeoffLaborLoaded({ labor: 1, laborQuantity: 100 })
      );

      expect(result).toEqual({ labor: 1, laborQuantity: 100, laborTotal: 0 });

      const result2 = takeoffLaborReducer(
        state,
        SharedTakeoffAction.takeoffLaborLoaded({ labor: undefined, laborQuantity: undefined })
      );

      expect(result2).toEqual({ labor: 0, laborQuantity: 1, laborTotal: 0 });
    });
  });

  describe('takeoffContentLoading', () => {
    it('should reset the labor state', () => {
      const result = takeoffLaborReducer(state, SharedTakeoffAction.takeoffContentLoading({ catalog: '', itemId: '' }));

      expect(result).toEqual(initialLaborState);
    });
  });

  describe('takeoffPriceAndLaborCalculated', () => {
    it('should set the calculated labor details', () => {
      const result = takeoffLaborReducer(
        state,
        SharedTakeoffAction.takeoffPriceAndLaborCalculated({
          labor: 1,
          laborQuantity: 100,
          laborTotal: 10,
          price: 0,
          priceQuantity: 1,
          priceTotal: 100,
        })
      );

      expect(result).toEqual({ labor: 1, laborQuantity: 100, laborTotal: 10 });

      const result2 = takeoffLaborReducer(
        state,
        SharedTakeoffAction.takeoffPriceAndLaborCalculated({
          labor: 1,
          laborQuantity: null,
          laborTotal: 10,
          price: 0,
          priceQuantity: 1,
          priceTotal: 100,
        })
      );

      expect(result2).toEqual({ labor: 1, laborQuantity: 1, laborTotal: 10 });
    });
  });

  describe('updateLabor', () => {
    it('should update labor', () => {
      const result = takeoffLaborReducer(state, TakeoffLaborAction.updateLabor({ labor: 5 }));

      expect(result.labor).toEqual(5);
    });
  });

  describe('updateLaborUnit', () => {
    it('should update labor unit', () => {
      const result = takeoffLaborReducer(state, TakeoffLaborAction.updateLaborUnit({ laborUnit: 5 }));

      expect(result.laborQuantity).toEqual(5);
    });
  });

  describe('laborCleared', () => {
    it('should zero the labor', () => {
      const result = takeoffLaborReducer(state, TakeoffLaborAction.laborCleared());

      expect(result.labor).toEqual(0);
    });
  });

  describe('laborUnitCleared', () => {
    it('should make the labor unit 1', () => {
      const result = takeoffLaborReducer(state, TakeoffLaborAction.laborUnitCleared());

      expect(result.laborQuantity).toEqual(1);
    });
  });
});
