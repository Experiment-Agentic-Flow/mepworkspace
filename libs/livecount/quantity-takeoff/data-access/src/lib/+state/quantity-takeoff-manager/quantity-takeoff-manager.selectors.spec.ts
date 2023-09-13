import {
  QUANTITY_TAKEOFF_FEATURE_KEY,
  QuantityTakeoffIdState,
  QuantityTakeoffPartialState,
  QuantityTakeoffState,
  getQuantityTakeoffState,
} from '../quantity-takeoff.reducer';
import * as quantityTakeoffManagerQuery from './quantity-takeoff-manager.selectors';
import cloneDeep from 'lodash/cloneDeep';
import {
  QuantityTakeoffManagerState,
  initialTakeoffManagerState,
  quantityTakeoffManagerReducer,
} from './quantity-takeoff-manager.reducer';
import { QuantityTakeoffItem, QuantityTakeoffItemDetails, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('Takeoff Labor Selectors', () => {
  let storeState: QuantityTakeoffPartialState;
  let quantityTakeoffManagerState: QuantityTakeoffManagerState;

  beforeEach(() => {
    quantityTakeoffManagerState = cloneDeep(initialTakeoffManagerState);
    storeState = {
      [QUANTITY_TAKEOFF_FEATURE_KEY]: { quantityTakeoffManager: quantityTakeoffManagerState } as QuantityTakeoffState,
    };
  });

  describe('getquantityTakeoffManagerState', () => {
    it('should return the takeoff quantity state', () => {
      quantityTakeoffManagerState.selectedRowTakeoffItem = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.manual,
      } as QuantityTakeoffItem;
      quantityTakeoffManagerState.updatedItemType = QuantityTakeoffItemType.manual;

      const result = quantityTakeoffManagerQuery.getQuantityTakeoffManagerState(storeState);

      expect(result).toEqual(quantityTakeoffManagerState);
    });
  });

  describe('getQuantityTakeoffItemQuantities', () => {
    it('should return the takeoff quantities from state', () => {
      quantityTakeoffManagerState.selectedRowTakeoffItem = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.manual,
      } as QuantityTakeoffItem;
      quantityTakeoffManagerState.updatedItemType = QuantityTakeoffItemType.manual;

      const result = quantityTakeoffManagerQuery.getSelectedRowItem(storeState);

      expect(result).toEqual(quantityTakeoffManagerState.selectedRowTakeoffItem);
    });
  });

  describe('getIsItemQuantitiesCount', () => {
    it('should return the takeoff quantity count from state', () => {
      quantityTakeoffManagerState.selectedRowTakeoffItem = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.manual,
      } as QuantityTakeoffItem;
      quantityTakeoffManagerState.updatedItemType = QuantityTakeoffItemType.manual;

      const result = quantityTakeoffManagerQuery.getUpdatedItemType(storeState);

      expect(result).toEqual(quantityTakeoffManagerState.updatedItemType);
    });
  });

  describe('getTakeoffManagerLoaded', () => {
    it('should return takeoff manager loaded from state', () => {
      const result = quantityTakeoffManagerQuery.getTakeoffManagerLoaded(storeState);

      expect(result).toEqual(quantityTakeoffManagerState.isTakeoffManagerLoaded);
    });
  });

  describe('getIsTakeoffItemDeleted', () => {
    it('should return takeoff manager deleted from state', () => {
      const result = quantityTakeoffManagerQuery.getIsTakeoffItemDeleted(storeState);

      expect(result).toEqual(quantityTakeoffManagerState.isTakeoffItemDeleted);
    });
  });

  describe('getGridViews', () => {
    it('should return grid views from state', () => {
      const result = quantityTakeoffManagerQuery.getGridViews(storeState);

      expect(result).toEqual(quantityTakeoffManagerState.gridViews);
    });
  });

  describe('getSelectedView', () => {
    it('should return selected view from state', () => {
      const result = quantityTakeoffManagerQuery.getSelectedView(storeState);

      expect(result).toEqual(quantityTakeoffManagerState.selectedView);
    });
  });

  describe('getGridState', () => {
    it('should return grid state from state', () => {
      const view = { id: 'view-id', name: 'view-name' };
      quantityTakeoffManagerState.gridViews = [view];
      quantityTakeoffManagerState.selectedView = view;
      const result = quantityTakeoffManagerQuery.getGridState(storeState);

      expect(result).toEqual(view);
    });
  });

  describe('getGridViewsHasDefaultView', () => {
    it('should return true if grid views from state has default view', () => {
      const view = { id: 'default', name: 'Default', gridConfig: { filterPanel: true } };
      quantityTakeoffManagerState.gridViews = [view];
      const result = quantityTakeoffManagerQuery.getGridViewsHasDefaultView(storeState);

      expect(result).toBeTruthy;
    });
  });
});
