import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import cloneDeep from 'lodash/cloneDeep';
import * as SharedTakeoffAction from './shared-takeoff.actions';
import * as TakeoffPanelAction from './takeoff-panel/takeoff-panel.actions';
import { clearFeatureState, initialState, sharedTakeoffReducer, SharedTakeoffState } from './shared-takeoff.reducer';
import * as TakeoffLaborAction from './takeoff-labor/takeoff-labor.actions';
import * as TakeoffMeasureAction from './takeoff-measure/takeoff-measure.actions';
import * as TakeoffPricingAction from './takeoff-pricing/takeoff-pricing.actions';

describe('SharedTakeoffReducer', () => {
  let state: SharedTakeoffState;

  beforeEach(() => {
    state = cloneDeep(initialState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = sharedTakeoffReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('takeoffDetailsLoaded', () => {
    it('should set activeTakeoff', () => {
      const result = sharedTakeoffReducer(state, SharedTakeoffAction.takeoffDetailsLoaded(<any>{}));

      expect(result.activeTakeoff).toBeTruthy();
      expect(result.isTakeoffPanelOpen).toEqual(false);
    });
  });

  describe('contentSelected', () => {
    it('should set the panel to open and initalize the activeTakeoff details', () => {
      const result = sharedTakeoffReducer(state, SharedTakeoffAction.takeoffContentLoading({ catalog: 'catalog', itemId: 'item-id' }));

      expect(result.isTakeoffPanelOpen).toEqual(true);
      expect(result.activeTakeoff).toEqual(
        jasmine.objectContaining({
          count: null,
          length: null,
          catalog: 'catalog',
          itemId: 'item-id',
          pricing: {
            price: 0,
            priceQuantity: 1,
            priceTotal: 0,
          },
          labor: {
            labor: 0,
            laborUnit: 1,
            laborTotal: 0,
          },
        })
      );
      expect(result.activeTakeoff.id).toBeTruthy();
    });
  });

  describe('takeoffPanelClosed', () => {
    it('should set isTakeoffPanelOpen to false and clear active takeoff and set takeoff quantity read only to false', () => {
      state.isTakeoffPanelOpen = true;
      state.isTakeoffMeasureTypeReadOnly = true;
      state.activeTakeoff = <any>{ id: '1234' };

      const result = sharedTakeoffReducer(state, TakeoffPanelAction.takeoffPanelClosed());

      expect(result.isTakeoffPanelOpen).toEqual(false);
      expect(result.isTakeoffMeasureTypeReadOnly).toEqual(false);
      expect(result.activeTakeoff).toBeUndefined();
    });
  });

  describe('takeoffPanelCancelled', () => {
    it('should set isTakeoffPanelOpen to false and clear active takeoff and set takeoff quantity read only to false', () => {
      state.isTakeoffPanelOpen = true;
      state.isTakeoffMeasureTypeReadOnly = true;
      state.activeTakeoff = <any>{ id: '1234' };

      const result = sharedTakeoffReducer(state, TakeoffPanelAction.takeoffPanelCancelled());

      expect(result.isTakeoffPanelOpen).toEqual(false);
      expect(result.isTakeoffMeasureTypeReadOnly).toEqual(false);
      expect(result.activeTakeoff).toBeUndefined();
    });
  });

  describe('takeoffCountCleared', () => {
    it('should clear the takeoff count and reset the price total to 0', () => {
      state.activeTakeoff = <any>{
        count: 234,
        pricing: {
          price: 32.56,
          priceQuantity: 1,
          priceTotal: 78.98,
        },
      };

      const result = sharedTakeoffReducer(state, TakeoffMeasureAction.takeoffCountCleared());

      expect(result.activeTakeoff.count).toEqual(null);
      expect(result.activeTakeoff.pricing).toEqual({
        price: 32.56,
        priceQuantity: 1,
        priceTotal: 0,
      });
    });

    it('should clear the takeoff count and reset the labor total to 0', () => {
      state.activeTakeoff = <any>{
        count: 234,
        labor: {
          labor: 32.56,
          laborUnit: 1,
          laborTotal: 78.98,
        },
      };

      const result = sharedTakeoffReducer(state, TakeoffMeasureAction.takeoffCountCleared());

      expect(result.activeTakeoff.count).toEqual(null);
      expect(result.activeTakeoff.labor).toEqual({
        labor: 32.56,
        laborUnit: 1,
        laborTotal: 0,
      });
    });
  });

  describe('takeoffLengthCleared', () => {
    it('should clear the takeoff length and reset the price total to 0', () => {
      state.activeTakeoff = <any>{
        length: 234,
        pricing: {
          price: 32.56,
          priceQuantity: 1,
          priceTotal: 78.98,
        },
      };

      const result = sharedTakeoffReducer(state, TakeoffMeasureAction.takeoffLengthCleared());

      expect(result.activeTakeoff.length).toEqual(null);
      expect(result.activeTakeoff.pricing).toEqual({
        price: 32.56,
        priceQuantity: 1,
        priceTotal: 0,
      });
    });

    it('should clear the takeoff length and reset the labor total to 0', () => {
      state.activeTakeoff = <any>{
        length: 234,
        labor: {
          labor: 32.56,
          laborUnit: 1,
          laborTotal: 78.98,
        },
      };

      const result = sharedTakeoffReducer(state, TakeoffMeasureAction.takeoffLengthCleared());

      expect(result.activeTakeoff.length).toEqual(null);
      expect(result.activeTakeoff.labor).toEqual({
        labor: 32.56,
        laborUnit: 1,
        laborTotal: 0,
      });
    });
  });

  describe('takeoffCountUpdated', () => {
    it('should update the takeoff count', () => {
      state.activeTakeoff = <any>{ count: undefined };

      const result = sharedTakeoffReducer(state, TakeoffMeasureAction.takeoffCountUpdated({ count: 123 }));

      expect(result.activeTakeoff.count).toEqual(123);
      expect(result.isTakeoffMeasureTypeReadOnly).toEqual(false);
    });
  });

  describe('takeoffLengthUpdated', () => {
    it('should update the takeoff length', () => {
      state.activeTakeoff = <any>{ length: undefined };

      const result = sharedTakeoffReducer(state, TakeoffMeasureAction.takeoffLengthUpdated({ length: 123 }));

      expect(result.activeTakeoff.length).toEqual(123);
      expect(result.isTakeoffMeasureTypeReadOnly).toEqual(false);
    });
  });

  describe('measureTypeSelected', () => {
    it('should update the takeoff length and reset the price total to 0', () => {
      state.activeTakeoff = <any>{
        length: undefined,
        pricing: {
          price: 32.56,
          priceQuantity: 1,
          priceTotal: 78.98,
        },
      };

      const result = sharedTakeoffReducer(
        state,
        TakeoffMeasureAction.measureTypeSelected({ measureType: ItemMeasureType.Length })
      );

      expect(result.activeTakeoff.measureType).toEqual(ItemMeasureType.Length);
      expect(result.isTakeoffMeasureTypeReadOnly).toEqual(false);
      expect(result.activeTakeoff.pricing).toEqual({
        price: 32.56,
        priceQuantity: 1,
        priceTotal: 0,
      });
    });

    it('should update the takeoff length and reset the labor total to 0', () => {
      state.activeTakeoff = <any>{
        length: undefined,
        labor: {
          labor: 32.56,
          laborUnit: 1,
          laborTotal: 78.98,
        },
      };

      const result = sharedTakeoffReducer(
        state,
        TakeoffMeasureAction.measureTypeSelected({ measureType: ItemMeasureType.Length })
      );

      expect(result.activeTakeoff.measureType).toEqual(ItemMeasureType.Length);
      expect(result.isTakeoffMeasureTypeReadOnly).toEqual(false);
      expect(result.activeTakeoff.labor).toEqual({
        labor: 32.56,
        laborUnit: 1,
        laborTotal: 0,
      });
    });
  });

  describe('updateTakeoffCount', () => {
    it('should make the count/length measure type readonly', () => {
      state.isTakeoffMeasureTypeReadOnly = false;

      const result = sharedTakeoffReducer(state, SharedTakeoffAction.updateTakeoffCount({quantity: 1}));

      expect(result.isTakeoffMeasureTypeReadOnly).toEqual(true);
    });
  });

  describe('updateTakeoffLength', () => {
    it('should make the count/length measure type readonly', () => {
      state.isTakeoffMeasureTypeReadOnly = false;

      const result = sharedTakeoffReducer(state, SharedTakeoffAction.updateTakeoffLength({quantity: 1}));

      expect(result.isTakeoffMeasureTypeReadOnly).toEqual(true);
    });
  });

  describe('takeoffPriceCalculated', () => {
    it('should update the price total', () => {
      state.activeTakeoff = <any>{
        count: 5,
        pricing: {
          price: 15.32,
          priceQuantity: 1,
          priceTotal: 61.28,
        },
      };

      const result = sharedTakeoffReducer(state, TakeoffPricingAction.takeoffPriceCalculated({ priceTotal: 76.6 }));

      expect(result.activeTakeoff.pricing.priceTotal).toEqual(76.6);
    });
  });

  describe('takeoffPriceLoaded', () => {
    it('should update the price and priceQuantity and set the price total to 0', () => {
      state.activeTakeoff = <any>{
        count: 5,
        pricing: {
          price: 15.32,
          priceQuantity: 1,
          priceTotal: 61.28,
        },
      };

      const result = sharedTakeoffReducer(
        state,
        TakeoffPricingAction.takeoffPriceLoaded({ price: 24.63, priceQuantity: 7 })
      );

      expect(result.activeTakeoff.pricing).toEqual({
        price: 24.63,
        priceQuantity: 7,
        priceTotal: 0,
      });
    });
  });

  describe('takeoffLaborCalculated', () => {
    it('should update the labor total', () => {
      state.activeTakeoff = <any>{
        count: 5,
        labor: {
          labor: 15.32,
          laborUnit: 1,
          laborTotal: 61.28,
        },
      };

      const result = sharedTakeoffReducer(state, TakeoffLaborAction.takeoffLaborCalculated({ laborTotal: 76.6 }));

      expect(result.activeTakeoff.labor.laborTotal).toEqual(76.6);
    });
  });

  describe('takeoffLaborLoaded', () => {
    it('should update the labor and laborUnit and set the labor total to 0', () => {
      state.activeTakeoff = <any>{
        count: 5,
        labor: {
          labor: 15.32,
          laborUnit: 1,
          laborTotal: 61.28,
        },
      };

      const result = sharedTakeoffReducer(state, TakeoffLaborAction.takeoffLaborLoaded({ labor: 24.63, laborUnit: 7 }));

      expect(result.activeTakeoff.labor).toEqual({
        labor: 24.63,
        laborUnit: 7,
        laborTotal: 0,
      });
    });
  });

  describe('takeoffPanelCommitted', () => {
    it('should busy the panel', () => {
      state.isTakeoffPanelBusy = false;
      const result = sharedTakeoffReducer(state, TakeoffPanelAction.takeoffPanelCommitted);

      expect(result.isTakeoffPanelBusy).toBeTrue();
    });
  });

  describe('takeoffCommitSuccess', () => {
    it('should reset state to initial', () => {
      state.isTakeoffPanelOpen = true;
      const result = sharedTakeoffReducer(state, SharedTakeoffAction.takeoffCommitSuccess);

      expect(result).toEqual(initialState);
    });
  });

  describe('takeoffCommitFailure', () => {
    it('should unbusy the takeoff panel', () => {
      state.isTakeoffPanelBusy = true;
      const result = sharedTakeoffReducer(state, SharedTakeoffAction.takeoffCommitFailure);

      expect(result.isTakeoffPanelBusy).toBeFalse();
    });
  });

  describe('Metareducer clearFeatureState', () => {
    [TakeoffPanelAction.takeoffPanelDestroyed, TakeoffPanelAction.takeoffPanelCancelled].forEach((clearAction) => {
      it('should clear the state when a clear state action type is received', () => {
        const populatedState = cloneDeep(state) as SharedTakeoffState;
        populatedState.activeTakeoff = { id: 'id' } as any;
        populatedState.isTakeoffPanelBusy = true;

        const reducer = clearFeatureState(sharedTakeoffReducer);
        const reducedState = reducer(populatedState, clearAction);

        expect(reducedState).toEqual(initialState);
      });
    });

    it('should NOT clear the state when a regular action is received', () => {
      const populatedState = cloneDeep(state) as SharedTakeoffState;
      populatedState.activeTakeoff = { id: 'id' } as any;
      populatedState.isTakeoffPanelBusy = true;

      const reducer = clearFeatureState(sharedTakeoffReducer);
      const reducedState = reducer(populatedState, { type: 'action' });

      expect(reducedState).toEqual(populatedState);
    });
  });
});
