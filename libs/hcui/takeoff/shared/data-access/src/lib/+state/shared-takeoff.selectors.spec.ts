import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import cloneDeep from 'lodash/cloneDeep';
import { SHARED_TAKEOFF_FEATURE_KEY, SharedTakeoffPartialState, SharedTakeoffState } from './shared-takeoff.reducer';
import { getSharedTakeoffState, getTakeoff, getTakeoffIdState } from './shared-takeoff.selectors';
import { initialDetailState } from './takeoff-detail/takeoff-detail.reducer';
import { initialLaborState } from './takeoff-labor/takeoff-labor.reducer';
import { initialMeasureState } from './takeoff-measure/takeoff-measure.reducer';
import { initialPanelState } from './takeoff-panel/takeoff-panel.reducer';
import { initialPricingState } from './takeoff-pricing/takeoff-pricing.reducer';

describe('Shared Takeoff Selectors', () => {
  let storeState: SharedTakeoffPartialState;
  let featureState: SharedTakeoffState;

  beforeEach(() => {
    featureState = cloneDeep({
      id: { value: null },
      detail: { ...initialDetailState },
      measure: { ...initialMeasureState },
      labor: { ...initialLaborState },
      pricing: { ...initialPricingState },
      takeoffPanel: { ...initialPanelState },
    });

    storeState = {
      [SHARED_TAKEOFF_FEATURE_KEY]: featureState,
    };
  });

  describe('getSharedTakeoffState', () => {
    it('should return the shared takeoff feature state', () => {
      featureState.id.value = 'id';
      featureState.measure.length = 0;
      featureState.labor.labor = 10;
      featureState.pricing.price = 100;
      featureState.detail.description = 'description';
      featureState.takeoffPanel.isTakeoffPanelOpen = true;

      const result = getSharedTakeoffState(storeState);

      expect(result).toEqual(featureState);
    });
  });

  describe('getTakeoffIdState', () => {
    it('should return the takeoff id', () => {
      featureState.id.value = 'id';
      const result = getTakeoffIdState(storeState);

      expect(result).toEqual('id');
    });
  });

  describe('getActiveTakeoff', () => {
    it('should return activeTakeoff', () => {
      featureState.id = { value: 'takeoff-id' };
      featureState.detail = {
        catalog: 'catalog',
        description: 'description',
        itemId: 'item-id',
        catalogNumber: 'catalog-no',
        itemType: 'item-type',
        manufacturer: 'manufacturer',
      };
      featureState.measure = {
        count: 100,
        length: 0,
        measureType: ItemMeasureType.Count,
        isTakeoffMeasureTypeReadOnly: true,
      };
      featureState.size = {
        firstSize: '100cm',
        secondSize: '200',
        thirdSize: '123 DIN',
      };
      featureState.labor = { labor: 1, laborQuantity: 100, laborTotal: 1 };
      featureState.pricing = { price: 100, priceQuantity: 1, priceTotal: 100 };
      featureState.takeoffPanel = { isTakeoffPanelBusy: false, isTakeoffPanelOpen: false };

      const expectedTakeoff: ActiveTakeoff = {
        id: featureState.id.value,
        catalog: featureState.detail.catalog,
        catalogNumber: featureState.detail.catalogNumber,
        count: featureState.measure.count,
        description: featureState.detail.description,
        length: featureState.measure.length,
        itemId: featureState.detail.itemId,
        itemType: featureState.detail.itemType,
        labor: featureState.labor,
        manufacturer: featureState.detail.manufacturer,
        measureType: featureState.measure.measureType,
        pricing: featureState.pricing,
        size: featureState.size,
      };

      const result = getTakeoff(storeState);

      expect(result).toEqual(expectedTakeoff);
    });
  });
});
