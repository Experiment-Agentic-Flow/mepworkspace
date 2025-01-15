import {
  QUANTITY_TAKEOFF_FEATURE_KEY,
  QuantityTakeoffIdState,
  QuantityTakeoffPartialState,
  QuantityTakeoffState,
  getQuantityTakeoffState,
} from '../quantity-takeoff.reducer';
import * as quantityTakeoffManagerQuery from './quantity-takeoff-manager.selectors';
import { cloneDeep } from 'lodash';
import {
  QuantityTakeoffManagerState,
  initialTakeoffManagerState,
  quantityTakeoffManagerReducer,
} from './quantity-takeoff-manager.reducer';
import {
  QuantityTakeoffItem,
  QuantityTakeoffItemDetails,
  QuantityTakeoffItemType,
} from '@hcworkspace/livecount/quantity-takeoff/model';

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
        itemType: QuantityTakeoffItemType.other,
      } as QuantityTakeoffItem;
      quantityTakeoffManagerState.updatedItemType = QuantityTakeoffItemType.other;

      const result = quantityTakeoffManagerQuery.getQuantityTakeoffManagerState(storeState);

      expect(result).toEqual(quantityTakeoffManagerState);
    });
  });

  describe('getQuantityTakeoffItemQuantities', () => {
    it('should return the takeoff quantities from state', () => {
      quantityTakeoffManagerState.selectedRowTakeoffItem = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
      } as QuantityTakeoffItem;
      quantityTakeoffManagerState.updatedItemType = QuantityTakeoffItemType.other;

      const result = quantityTakeoffManagerQuery.getSelectedRowItem(storeState);

      expect(result).toEqual(quantityTakeoffManagerState.selectedRowTakeoffItem);
    });
  });

  describe('getIsItemQuantitiesCount', () => {
    it('should return the takeoff quantity count from state', () => {
      quantityTakeoffManagerState.selectedRowTakeoffItem = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
      } as QuantityTakeoffItem;
      quantityTakeoffManagerState.updatedItemType = QuantityTakeoffItemType.other;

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

  describe('getCurrentGridState', () => {
    it('should return current grid state', () => {
      const result = quantityTakeoffManagerQuery.getCurrentGridState(storeState);

      expect(result).toEqual(quantityTakeoffManagerState.currentGridState);
    });
  });

  describe('getIsGridEdited', () => {
    it('should return is grid edited from state', () => {
      const result = quantityTakeoffManagerQuery.getIsGridEdited(storeState);

      expect(result).toEqual(quantityTakeoffManagerState.isGridEdited);
    });
  });

  describe('getObjects3DToHighlight', () => {
    it('should return 3D objects to highlight from state', () => {
      quantityTakeoffManagerState.selectedRowTakeoffItem = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
      } as QuantityTakeoffItem;
      quantityTakeoffManagerState.updatedItemType = QuantityTakeoffItemType.other;

      const result = quantityTakeoffManagerQuery.getObjects3DToHighlight(storeState);

      expect(result).toEqual({
        referenceId: quantityTakeoffManagerState.selectedRowTakeoffItem?.referenceId || null,
        modelIndices: quantityTakeoffManagerState.objects3DToBeHighlighted,
      });
    });
  });
  describe('getRestoreQuantityStatus', () => {
    it('should return restore quantity status from state', () => {
      quantityTakeoffManagerState.isQuantityRestored = true;
      const result = quantityTakeoffManagerQuery.getRestoreQuantityStatus(storeState);

      expect(result).toEqual(true);
    });
  });
  describe('getColumnOptions', () => {
    it('should return column options from state', () => {
      quantityTakeoffManagerState.columnOptions = {
        defaultVisibleColumns: ['column1', 'column2', 'column3'],
        jobModelProperties: ['property1', 'property2', 'property3'],
        itemTypes: ['door', 'window', 'other'],
      };
      const result = quantityTakeoffManagerQuery.getColumnOptions(storeState);

      expect(result).toEqual(quantityTakeoffManagerState.columnOptions);
    });
  });

  describe('getDrawingSelection', () => {
    it('should return drawing selection from state', () => {
      quantityTakeoffManagerState.isDrawingSelected = true;
      const result = quantityTakeoffManagerQuery.getDrawingSelection(storeState);

      expect(result).toEqual(true);
    });
  });

  describe('getQuantityTakeoffIdsForDeletion', () => {
    it('should return quantityTakeoffIdsForDeletion from state', () => {
      quantityTakeoffManagerState.quantityTakeoffIdsForDeletion = ['1', '2', '3'];
      const result = quantityTakeoffManagerQuery.getQuantityTakeoffIdsForDeletion(storeState);

      expect(result).toEqual(quantityTakeoffManagerState.quantityTakeoffIdsForDeletion);
    });
  });
});
