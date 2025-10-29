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
  PropertyResetRequest,
  QuantityTakeoffItem,
  QuantityTakeoffItemType,
  OriginType,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { ConnectFileItem } from '../../models/connect-file-data.interface';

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

      const result = quantityTakeoffManagerQuery.getSelectedRowItem(storeState);

      expect(result).toEqual(quantityTakeoffManagerState.selectedRowTakeoffItem);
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

      const result = quantityTakeoffManagerQuery.getObjects3DToHighlight(storeState);

      expect(result).toEqual({
        referenceId: quantityTakeoffManagerState.selectedRowTakeoffItem?.referenceId || null,
        modelIndices: quantityTakeoffManagerState.objects3DToBeHighlighted,
      });
    });
  });
  describe('getPropertyCellDataToReset', () => {
    it('should return reset property cell data from state', () => {
      const data = {
        fieldName: 'count',
        takeoffData: {
          id: '1',
          itemType: QuantityTakeoffItemType.other,
          origin: 'test',
          count: { value: 1, isManuallyEdited: false },
        } as ConnectFileItem,
      } as PropertyResetRequest;
      quantityTakeoffManagerState.propertyCellDataToReset = data;
      const result = quantityTakeoffManagerQuery.getPropertyCellDataToReset(storeState);

      expect(result).toEqual(data);
    });
  });

  describe('getPropertyChangesetRemovalResult', () => {
    it('should return property restore status from state', () => {
      quantityTakeoffManagerState.isPropertyChangesetRemoved = true;
      const result = quantityTakeoffManagerQuery.getPropertyChangesetRemovalResult(storeState);

      expect(result).toEqual(true);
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

  describe('selectShow3DViewer', () => {
    it('should return show3DViewer from state', () => {
      quantityTakeoffManagerState.show3DView = true;
      const result = quantityTakeoffManagerQuery.select3DView(storeState);

      expect(result).toEqual(true);
    });
  });

  describe('getConnectModelsDataProcessed', () => {
    it('should return connectModelsDataProcessed from state', () => {
      quantityTakeoffManagerState.connectModelsDataProcessed = true;
      const result = quantityTakeoffManagerQuery.getConnectModelsDataProcessed(storeState);
      expect(result).toBe(true);
    });
  });

  describe('getFieldsToProject', () => {
    it('should return FieldsToProject  from state', () => {
      quantityTakeoffManagerState.fieldsToProject = ['count', 'length'];
      const result = quantityTakeoffManagerQuery.getFieldsToProject(storeState);
      expect(result).toEqual(['count', 'length']);
    });
  });

  describe('getIsQuantityTakeoffLoading', () => {
    [true, false].forEach((isLoading) => {
      it(`should return isQuantityTakeoffLoading as ${isLoading} from state`, () => {
        quantityTakeoffManagerState.isQuantityTakeoffLoading = isLoading;
        const result = quantityTakeoffManagerQuery.getIsQuantityTakeoffLoading(storeState);
        expect(result).toBe(isLoading);
      });
    });
  });

  describe('getAddManualElementToItem', () => {
    it('should return addManualElementToItem from state', () => {
      const parentData: QuantityTakeoffItem = {
        id: 'parent-123',
        itemDescription: 'Parent Item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: 'est-456',
      };
      quantityTakeoffManagerState.addManualElementToItem = { parentData };

      const result = quantityTakeoffManagerQuery.getAddManualElementToItem(storeState);

      expect(result).toEqual(quantityTakeoffManagerState.addManualElementToItem);
    });
  });

  describe('getIsElementResetting', () => {
    it('should return isElementResetting from state', () => {
      quantityTakeoffManagerState.isElementResetting = true;
      const result = quantityTakeoffManagerQuery.getIsElementResetting(storeState);
      expect(result).toBe(true);
    });
  });
});
