import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import cloneDeep from 'lodash/cloneDeep';
import { initialPanelState } from './quantity-takeoff-panel/quantity-takeoff-panel.reducer';
import { QuantityTakeoffPartialState, QuantityTakeoffState, QUANTITY_TAKEOFF_FEATURE_KEY } from './quantity-takeoff.reducer';
import { initialDetailState } from './quantity-takeoff-item-detail/quantity-takeoff-item-detail.reducer';
import { getQuantityTakeoffState, getQuantityTakeoffIdState, getQuantityTakeoff } from './quantity-takeoff.selectors';

describe('Takeoff Selectors', () => {
  let storeState: QuantityTakeoffPartialState;
  let featureState: QuantityTakeoffState;

  beforeEach(() => {
    featureState = cloneDeep({
      id: { value: null },
      quantityTakeoffItemDetails: { ...initialDetailState },
      quantityTakeoffPanel: { ...initialPanelState }
    });
    storeState = {
      [QUANTITY_TAKEOFF_FEATURE_KEY]: featureState,
    };
  });

  describe('getQuantityTakeoffState', () => {
    it('should return the takeoff feature state', () => {
      featureState.id.value = 'id';
      featureState.quantityTakeoffItemDetails = { itemDescription: 'item 1', itemType: 'cable', isItemDescriptionUniqueError: false };
      featureState.quantityTakeoffPanel = { isQuantityTakeoffPanelOpen: false };

      const result = getQuantityTakeoffState(storeState);
      expect(result).toEqual(featureState);
    });
  });

  describe('getQuantityTakeoff', () => {
    it('should return the takeoff', () => {
      featureState.id.value = 'id';
      featureState.quantityTakeoffItemDetails = { itemDescription: 'item 1', itemType: 'cable', isItemDescriptionUniqueError: false };
      featureState.quantityTakeoffPanel = { isQuantityTakeoffPanelOpen: false };

      const result = getQuantityTakeoff(storeState);
      expect(result).toEqual({
        id: featureState.id.value,
        ...featureState.quantityTakeoffItemDetails
      });
    });
  });

  describe('getQuantityTakeoffIdState', () => {
    it('should return the takeoff Id state', () => {
      featureState.id.value = 'id';
      featureState.quantityTakeoffItemDetails = { itemDescription: 'item 1', itemType: 'cable', isItemDescriptionUniqueError: false };
      featureState.quantityTakeoffPanel = { isQuantityTakeoffPanelOpen: false };

      const result = getQuantityTakeoffIdState(storeState);
      expect(result).toEqual(featureState.id.value);
    });
  });
});
