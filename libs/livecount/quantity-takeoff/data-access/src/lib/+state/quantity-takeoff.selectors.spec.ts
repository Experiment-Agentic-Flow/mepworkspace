import { QuantityAnnotationType, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { cloneDeep } from 'lodash';
import { initialDetailState } from './quantity-takeoff-item-detail/quantity-takeoff-item-detail.reducer';
import { initialQuantitiesState } from './quantity-takeoff-item-quantities/quantity-takeoff-item-quantities.reducer';
import { initialPanelState } from './quantity-takeoff-panel/quantity-takeoff-panel.reducer';
import {
  QUANTITY_TAKEOFF_FEATURE_KEY,
  QuantityTakeoffPartialState,
  QuantityTakeoffState,
} from './quantity-takeoff.reducer';
import {
  getPanelState,
  getQuantityTakeoff,
  getQuantityTakeoffIdState,
  getQuantityTakeoffState,
} from './quantity-takeoff.selectors';

describe('Takeoff Selectors', () => {
  let storeState: QuantityTakeoffPartialState;
  let featureState: QuantityTakeoffState;

  beforeEach(() => {
    featureState = cloneDeep({
      id: { value: null },
      quantityTakeoffItemDetails: { ...initialDetailState },
      quantityTakeoffPanel: { ...initialPanelState },
      quantityTakeoffItemQuantities: { ...initialQuantitiesState },
    } as QuantityTakeoffState);
    storeState = {
      [QUANTITY_TAKEOFF_FEATURE_KEY]: featureState,
    };
  });

  describe('getQuantityTakeoffState', () => {
    it('should return the takeoff feature state', () => {
      featureState.id.value = 'id';
      featureState.quantityTakeoffItemDetails = {
        itemDescription: 'item 1',
        itemType: QuantityTakeoffItemType.other,
        referenceId: 'referenceId',
        jobModelId: 'jobModelId',
        parentId: 'parentId',
      };
      featureState.quantityTakeoffPanel = { isQuantityTakeoffPanelOpen: false };
      featureState.quantityTakeoffItemQuantities = {
        count: { quantityTakeoffId: '1', value: 1, annotationId: '1' },
        activeQuantity: { name: 'count', annotationType: QuantityAnnotationType.count },
        inActiveQuantityName: 'length',
        annotationGroups: [],
      };

      const result = getQuantityTakeoffState(storeState);
      expect(result).toEqual(featureState);
    });
  });

  describe('getQuantityTakeoff', () => {
    it('should return the takeoff', () => {
      featureState.id.value = 'id';
      featureState.quantityTakeoffItemDetails = {
        itemDescription: 'item 1',
        itemType: QuantityTakeoffItemType.other,
        referenceId: 'referenceId',
        jobModelId: 'jobModelId',
        parentId: 'parentId',
      };
      featureState.quantityTakeoffPanel = { isQuantityTakeoffPanelOpen: false };
      featureState.quantityTakeoffItemQuantities = {
        count: { quantityTakeoffId: '1', value: 1, annotationId: '1' },
        activeQuantity: { name: 'count', annotationType: QuantityAnnotationType.count },
        inActiveQuantityName: 'length',
        annotationGroups: [],
      };

      const result = getQuantityTakeoff(storeState);
      expect(result).toEqual({
        id: featureState.id.value,
        itemDescription: featureState.quantityTakeoffItemDetails.itemDescription,
        itemType: featureState.quantityTakeoffItemDetails.itemType,
        referenceId: featureState.quantityTakeoffItemDetails.referenceId,
        jobModelId: featureState.quantityTakeoffItemDetails.jobModelId,
        parentId: featureState.quantityTakeoffItemDetails.parentId,
        ...featureState.quantityTakeoffItemQuantities,
        estimateId: undefined,
        origin: undefined,
      });
    });
  });

  describe('getQuantityTakeoffIdState', () => {
    it('should return the takeoff Id state', () => {
      featureState.id.value = 'id';
      featureState.quantityTakeoffItemDetails = {
        itemDescription: 'item 1',
        itemType: QuantityTakeoffItemType.other,
        referenceId: 'referenceId',
        jobModelId: 'jobModelId',
        parentId: 'parentId',
      };
      featureState.quantityTakeoffPanel = { isQuantityTakeoffPanelOpen: false };
      featureState.quantityTakeoffItemQuantities = {
        count: { quantityTakeoffId: '1', value: 1, annotationId: '1' },
        activeQuantity: { name: 'count', annotationType: QuantityAnnotationType.count },
        inActiveQuantityName: 'length',
        annotationGroups: [],
      };

      const result = getQuantityTakeoffIdState(storeState);
      expect(result).toEqual(featureState.id.value);
    });
  });

  describe('getPanelState', () => {
    it('should return the panel state', () => {
      featureState.quantityTakeoffPanel = { isQuantityTakeoffPanelOpen: false };
      const result = getPanelState(storeState);
      expect(result).toEqual(featureState.quantityTakeoffPanel.isQuantityTakeoffPanelOpen);
    });
  });
});
