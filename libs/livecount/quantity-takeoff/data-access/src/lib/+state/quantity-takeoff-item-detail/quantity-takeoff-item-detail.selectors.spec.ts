import {
  QUANTITY_TAKEOFF_FEATURE_KEY,
  QuantityTakeoffIdState,
  QuantityTakeoffPartialState,
  QuantityTakeoffState,
  getQuantityTakeoffState,
} from '../quantity-takeoff.reducer';
import * as TakeoffItemDetailsQuery from './quantity-takeoff-item-detail.selectors';
import cloneDeep from 'lodash/cloneDeep';
import { QuantityTakeoffItemDetailsState, initialDetailState } from './quantity-takeoff-item-detail.reducer';
import { QuantityTakeoffItemDetails, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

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
      quantityTakeoffItemDetailsState.itemType = QuantityTakeoffItemType.Manual;
      quantityTakeoffItemDetailsState.isItemDescriptionUniqueError = false;

      const result = TakeoffItemDetailsQuery.getQuantityTakeoffItemDetialsState(storeState);

      expect(result).toEqual(quantityTakeoffItemDetailsState);
    });
  });

  describe('getQuantityTakeoffItemDetails', () => {
    it('should return the takeoff Item Details', () => {
      quantityTakeoffItemDetailsState.itemDescription = 'item 1';
      quantityTakeoffItemDetailsState.itemType = QuantityTakeoffItemType.Manual;
      quantityTakeoffItemDetailsState.isItemDescriptionUniqueError = false;

      const result = TakeoffItemDetailsQuery.getQuantityTakeoffItemDetails(storeState);

      expect(result).toEqual(quantityTakeoffItemDetailsState);
    });
  });

  describe('getIsItemDescriptionUniqueError', () => {
    it('should return the Item Desc Unique Error', () => {
      quantityTakeoffItemDetailsState.itemDescription = 'item 1';
      quantityTakeoffItemDetailsState.itemType = QuantityTakeoffItemType.Manual;
      quantityTakeoffItemDetailsState.isItemDescriptionUniqueError = true;

      const result = TakeoffItemDetailsQuery.getIsItemDescriptionUniqueError(storeState);

      expect(result).toEqual(quantityTakeoffItemDetailsState.isItemDescriptionUniqueError);
    });
  });

  describe('getItemDescription', () => {
    it('should return the Item Description', () => {
      quantityTakeoffItemDetailsState.itemDescription = 'item 1';
      quantityTakeoffItemDetailsState.itemType = QuantityTakeoffItemType.Manual;
      quantityTakeoffItemDetailsState.isItemDescriptionUniqueError = true;

      const result = TakeoffItemDetailsQuery.getItemDescription(storeState);

      expect(result).toEqual(quantityTakeoffItemDetailsState.itemDescription);
    });
  });

  describe('getItemType', () => {
    it('should return the Item type', () => {
      quantityTakeoffItemDetailsState.itemDescription = 'item 1';
      quantityTakeoffItemDetailsState.itemType = QuantityTakeoffItemType.Manual;
      quantityTakeoffItemDetailsState.isItemDescriptionUniqueError = true;

      const result = TakeoffItemDetailsQuery.getItemType(storeState);

      expect(result).toEqual(quantityTakeoffItemDetailsState.itemType);
    });
  });
});
