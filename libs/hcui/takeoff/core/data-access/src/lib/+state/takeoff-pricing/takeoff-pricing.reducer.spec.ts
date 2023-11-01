import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import cloneDeep from 'lodash/cloneDeep';
import * as CoreTakeoffAction from '../core-takeoff.actions';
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

  describe('countCleared', () => {
    it('should zero the price total', () => {
      const result = takeoffPricingReducer(state, TakeoffMeasureAction.countCleared());

      expect(result.priceTotal).toEqual(0);
    });
  });

  describe('lengthCleared', () => {
    it('should zero the price total', () => {
      const result = takeoffPricingReducer(state, TakeoffMeasureAction.lengthCleared());

      expect(result.priceTotal).toEqual(0);
    });
  });

  describe('takeoffPricingCalculated', () => {
    it('should set the calculated pricing total', () => {
      const result = takeoffPricingReducer(state, CoreTakeoffAction.priceTotalCalculated({ priceTotal: 100 }));

      expect(result.priceTotal).toEqual(100);
    });
  });

  describe('takeoffPricingLoaded', () => {
    it('should set loaded pricing details and initalize the total as 0', () => {
      const result = takeoffPricingReducer(
        state,
        CoreTakeoffAction.pricingLoaded({ price: 1, priceQuantity: 100 })
      );

      expect(result).toEqual({ price: 1, priceQuantity: 100, priceTotal: 0 });

      const result2 = takeoffPricingReducer(
        state,
        CoreTakeoffAction.pricingLoaded({ price: undefined, priceQuantity: undefined })
      );

      expect(result2).toEqual({ price: 0, priceQuantity: 1, priceTotal: 0 });
    });
  });

  describe('takeoffContentLoading', () => {
    it('should reset the pricing state', () => {
      const result = takeoffPricingReducer(
        state,
        CoreTakeoffAction.contentLoading({ catalog: '', itemId: '' })
      );

      expect(result).toEqual(initialPricingState);
    });
  });

  describe('takeoffPriceAndLaborCalculated', () => {
    it('should set the calculated price details', () => {
      const result = takeoffPricingReducer(
        state,
        CoreTakeoffAction.priceAndLaborCalculated({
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
        CoreTakeoffAction.priceAndLaborCalculated({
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

  describe('priceUpdated', () => {
    it('should set the price state', () => {
      const result = takeoffPricingReducer(state, PricingTakeoffAction.priceUpdated({ price: 10 }));

      expect(result.price).toEqual(10);
    });
  });

  describe('priceQuantityUpdated', () => {
    it('should set the price state', () => {
      const result = takeoffPricingReducer(
        state,
        PricingTakeoffAction.priceQuantityUpdated({ priceQuantity: 10 })
      );

      expect(result.priceQuantity).toEqual(10);
    });
  });

  describe('priceCleared', () => {
    it('should set the price state', () => {
      const result = takeoffPricingReducer(state, PricingTakeoffAction.priceCleared());

      expect(result.price).toEqual(0);
      expect(result.priceTotal).toEqual(0);
    });
  });

  describe('takeoffPriceQuantityCleared', () => {
    it('should set the price state', () => {
      const result = takeoffPricingReducer(state, PricingTakeoffAction.priceQuantityCleared());

      expect(result.priceQuantity).toEqual(1);
    });
  });
});
