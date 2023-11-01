import {
  QUANTITY_TAKEOFF_FEATURE_KEY,
  QuantityTakeoffPartialState,
  QuantityTakeoffState,
} from '../quantity-takeoff.reducer';
import * as TakeoffItemDetailsQuery from './quantity-takeoff-item-detail.selectors';
import cloneDeep from 'lodash/cloneDeep';
import { QuantityTakeoffItemDetailsState, initialDetailState } from './quantity-takeoff-item-detail.reducer';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('Takeoff Labor Selectors', () => {
  let storeState: QuantityTakeoffPartialState;
  let quantityTakeoffItemDetailsState: QuantityTakeoffItemDetailsState;

  beforeEach(() => {
    quantityTakeoffItemDetailsState = cloneDeep(initialDetailState);
    storeState = {
      [QUANTITY_TAKEOFF_FEATURE_KEY]: {
        quantityTakeoffItemDetails: quantityTakeoffItemDetailsState,
      } as QuantityTakeoffState,
    };
  });

  describe('getQuantityTakeoffItemDetialsState', () => {
    it('should return the takeoff Item Details state', () => {
      quantityTakeoffItemDetailsState.itemDescription = 'item 1';
      quantityTakeoffItemDetailsState.itemType = QuantityTakeoffItemType.other;

      const result = TakeoffItemDetailsQuery.getQuantityTakeoffItemDetialsState(storeState);

      expect(result).toEqual(quantityTakeoffItemDetailsState);
    });
  });

  describe('getQuantityTakeoffItemDetails', () => {
    it('should return the takeoff Item Details', () => {
      quantityTakeoffItemDetailsState.itemDescription = 'item 1';
      quantityTakeoffItemDetailsState.itemType = QuantityTakeoffItemType.other;

      const result = TakeoffItemDetailsQuery.getQuantityTakeoffItemDetails(storeState);

      expect(result).toEqual(quantityTakeoffItemDetailsState);
    });
  });

  describe('getItemDescription', () => {
    it('should return the Item Description', () => {
      quantityTakeoffItemDetailsState.itemDescription = 'item 1';
      quantityTakeoffItemDetailsState.itemType = QuantityTakeoffItemType.other;

      const result = TakeoffItemDetailsQuery.getItemDescription(storeState);

      expect(result).toEqual(quantityTakeoffItemDetailsState.itemDescription);
    });
  });

  describe('getItemType', () => {
    it('should return the Item type', () => {
      quantityTakeoffItemDetailsState.itemDescription = 'item 1';
      quantityTakeoffItemDetailsState.itemType = QuantityTakeoffItemType.other;

      const result = TakeoffItemDetailsQuery.getItemType(storeState);

      expect(result).toEqual(quantityTakeoffItemDetailsState.itemType);
    });
  });
});
