import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import cloneDeep from 'lodash/cloneDeep';
import * as SharedTakeoffAction from '../shared-takeoff.actions';
import * as TakeoffMeasureAction from '../takeoff-measure/takeoff-measure.actions';
import * as PricingTakeoffAction from './takeoff-pricing.actions';
import { TakeoffPricingState, initialPricingState, takeoffPricingReducer } from './takeoff-pricing.reducer';

describe('TakeoffPricingReducer', () => {
  let state: TakeoffPricingState;

  beforeEach(() => {
    state = cloneDeep(initialPricingState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = takeoffPricingReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('measureTypeSelected', () => {
    it('should zero the pricing total', () => {
      state.priceTotal = 100;
      const result = takeoffPricingReducer(
        state,
        TakeoffMeasureAction.measureTypeSelected({ measureType: ItemMeasureType.Count })
      );

      expect(result.priceTotal).toEqual(0);
    });
  });

  describe('takeoffCountCleared', () => {
    it('should zero the price total', () => {
      const result = takeoffPricingReducer(state, TakeoffMeasureAction.takeoffCountCleared());

      expect(result.priceTotal).toEqual(0);
    });
  });

  describe('takeoffLengthCleared', () => {
    it('should zero the price total', () => {
      const result = takeoffPricingReducer(state, TakeoffMeasureAction.takeoffLengthCleared());

      expect(result.priceTotal).toEqual(0);
    });
  });

  describe('takeoffPricingCalculated', () => {
    it('should set the calculated pricing total', () => {
      const result = takeoffPricingReducer(state, SharedTakeoffAction.takeoffPriceCalculated({ priceTotal: 100 }));

      expect(result.priceTotal).toEqual(100);
    });
  });

  describe('takeoffPricingLoaded', () => {
    it('should set loaded pricing details and initalize the total as 0', () => {
      const result = takeoffPricingReducer(
        state,
        SharedTakeoffAction.takeoffPriceLoaded({ price: 1, priceQuantity: 100 })
      );

      expect(result).toEqual({ price: 1, priceQuantity: 100, priceTotal: 0 });

      const result2 = takeoffPricingReducer(
        state,
        SharedTakeoffAction.takeoffPriceLoaded({ price: undefined, priceQuantity: undefined })
      );

      expect(result2).toEqual({ price: 0, priceQuantity: 1, priceTotal: 0 });
    });
  });

  describe('takeoffContentLoading', () => {
    it('should reset the pricing state', () => {
      const result = takeoffPricingReducer(
        state,
        SharedTakeoffAction.takeoffContentLoading({ catalog: '', itemId: '' })
      );

      expect(result).toEqual(initialPricingState);
    });
  });

  describe('takeoffPriceAndLaborCalculated', () => {
    it('should set the calculated price details', () => {
      const result = takeoffPricingReducer(
        state,
        SharedTakeoffAction.takeoffPriceAndLaborCalculated({
          labor: 1,
          laborQuantity: 100,
          laborTotal: 10,
          price: 3,
          priceQuantity: 42,
          priceTotal: 55,
        })
      );

      expect(result).toEqual({ price: 3, priceQuantity: 42, priceTotal: 55 });

      const result2 = takeoffPricingReducer(
        state,
        SharedTakeoffAction.takeoffPriceAndLaborCalculated({
          labor: 1,
          laborQuantity: 100,
          laborTotal: 10,
          price: 3,
          priceQuantity: null,
          priceTotal: 55,
        })
      );

      expect(result2).toEqual({ price: 3, priceQuantity: 1, priceTotal: 55 });
    });
  });

  describe('takeoffPriceUpdated', () => {
    it('should set the price state', () => {
      const result = takeoffPricingReducer(state, PricingTakeoffAction.takeoffPriceUpdated({ price: 10 }));

      expect(result.price).toEqual(10);
    });
  });

  describe('takeoffPriceQuantityUpdated', () => {
    it('should set the price state', () => {
      const result = takeoffPricingReducer(
        state,
        PricingTakeoffAction.takeoffPriceQuantityUpdated({ priceQuantity: 10 })
      );

      expect(result.priceQuantity).toEqual(10);
    });
  });

  describe('takeoffPriceCleared', () => {
    it('should set the price state', () => {
      const result = takeoffPricingReducer(state, PricingTakeoffAction.takeoffPriceCleared());

      expect(result.price).toEqual(0);
      expect(result.priceTotal).toEqual(0);
    });
  });

  describe('takeoffPriceQuantityCleared', () => {
    it('should set the price state', () => {
      const result = takeoffPricingReducer(state, PricingTakeoffAction.takeoffPriceQuantityCleared());

      expect(result.priceQuantity).toEqual(1);
    });
  });
});
