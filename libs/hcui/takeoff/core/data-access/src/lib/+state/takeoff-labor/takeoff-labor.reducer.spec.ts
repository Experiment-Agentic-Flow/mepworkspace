import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as CoreTakeoffAction from '../core-takeoff.actions';
import * as TakeoffMeasureAction from '../takeoff-measure/takeoff-measure.actions';
import * as TakeoffLaborAction from '../takeoff-labor/takeoff-labor.actions';
import { TakeoffLaborState, initialLaborState, takeoffLaborReducer } from './takeoff-labor.reducer';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { cloneDeep } from 'lodash';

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

  describe('countCleared', () => {
    it('should zero the price total', () => {
      const result = takeoffLaborReducer(state, TakeoffMeasureAction.countCleared());

      expect(result.laborTotal).toEqual(0);
    });
  });

  describe('lengthCleared', () => {
    it('should zero the price total', () => {
      const result = takeoffLaborReducer(state, TakeoffMeasureAction.lengthCleared());

      expect(result.laborTotal).toEqual(0);
    });
  });

  describe('takeoffLaborCalculated', () => {
    it('should set the calculated labor total', () => {
      const result = takeoffLaborReducer(state, CoreTakeoffAction.laborTotalCalculated({ laborTotal: 100 }));

      expect(result.laborTotal).toEqual(100);
    });
  });

  describe('takeoffLaborLoaded', () => {
    it('should set the loaded labor details and initialize the total as 0', () => {
      const result = takeoffLaborReducer(
        state,
        CoreTakeoffAction.laborLoaded({
          labor: 1,
          laborQuantity: 100,
          laborValues: {
            [LaborUnits.NECANormal]: 5.0,
            [LaborUnits.NECADifficult]: 6.0,
            [LaborUnits.NECAVeryDifficult]: 7.0,
          },
        })
      );

      expect(result).toEqual({
        labor: 1,
        laborQuantity: 100,
        laborTotal: 0,
        laborValues: {
          [LaborUnits.NECANormal]: 5.0,
          [LaborUnits.NECADifficult]: 6.0,
          [LaborUnits.NECAVeryDifficult]: 7.0,
        },
      });

      const result2 = takeoffLaborReducer(
        state,
        CoreTakeoffAction.laborLoaded({ labor: undefined, laborQuantity: undefined })
      );

      expect(result2).toEqual({ labor: 0, laborQuantity: 1, laborTotal: 0, laborValues: {} });
    });
  });

  describe('takeoffContentLoading', () => {
    it('should reset the labor state', () => {
      const result = takeoffLaborReducer(state, CoreTakeoffAction.contentLoading({ catalog: '', itemId: '' }));

      expect(result).toEqual(initialLaborState);
    });
  });

  describe('takeoffPriceAndLaborCalculated', () => {
    it('should set the calculated labor details', () => {
      const result = takeoffLaborReducer(
        state,
        CoreTakeoffAction.priceAndLaborCalculated({
          labor: 1,
          laborQuantity: 100,
          laborTotal: 10,
          price: 0,
          priceQuantity: 1,
          priceTotal: 100,
        })
      );

      expect(result).toEqual({ labor: 1, laborQuantity: 100, laborTotal: 10, laborValues: {} });

      const result2 = takeoffLaborReducer(
        state,
        CoreTakeoffAction.priceAndLaborCalculated({
          labor: 1,
          laborQuantity: null,
          laborTotal: 10,
          price: 0,
          priceQuantity: 1,
          priceTotal: 100,
        })
      );

      expect(result2).toEqual({ labor: 1, laborQuantity: 1, laborTotal: 10, laborValues: {} });
    });
  });

  describe('laborHoursUpdated', () => {
    it('should update labor', () => {
      const result = takeoffLaborReducer(state, TakeoffLaborAction.laborHoursUpdated({ labor: 5 }));

      expect(result.labor).toEqual(5);
    });
  });

  describe('laborUnitUpdated', () => {
    it('should update labor unit', () => {
      const result = takeoffLaborReducer(state, TakeoffLaborAction.laborQuantityUpdated({ laborUnit: 5 }));

      expect(result.laborQuantity).toEqual(5);
    });
  });

  describe('laborHoursCleared', () => {
    it('should zero the labor', () => {
      const result = takeoffLaborReducer(state, TakeoffLaborAction.laborHoursCleared());

      expect(result.labor).toEqual(0);
    });
  });

  describe('laborUnitCleared', () => {
    it('should make the labor unit 1', () => {
      const result = takeoffLaborReducer(state, TakeoffLaborAction.laborQuantityCleared());

      expect(result.laborQuantity).toEqual(1);
    });
  });
});
