import { QUANTITY_TAKEOFF_FEATURE_KEY, QuantityTakeoffIdState, QuantityTakeoffPartialState, QuantityTakeoffState, getQuantityTakeoffState } from '../quantity-takeoff.reducer';
import * as TakeoffItemDetailsQuery from './quantity-takeoff-item-quantities.selectors';
import cloneDeep from 'lodash/cloneDeep';
import { QuantityTakeoffItemQuantitiesState, initialQuantitiesState } from './quantity-takeoff-item-quantities.reducer';
import { QuantityTakeoffItemDetails } from '@hcworkspace/viconext/qty-takeoff/model';

describe('Takeoff Labor Selectors', () => {
  let storeState: QuantityTakeoffPartialState;
  let quantityTakeoffItemQuantitiesState: QuantityTakeoffItemQuantitiesState;

  beforeEach(() => {
    quantityTakeoffItemQuantitiesState = cloneDeep(initialQuantitiesState);
    storeState = {
      [QUANTITY_TAKEOFF_FEATURE_KEY]: { qunatityTakeoffItemQuantities: quantityTakeoffItemQuantitiesState } as QuantityTakeoffState,
    };
  });

 
});
