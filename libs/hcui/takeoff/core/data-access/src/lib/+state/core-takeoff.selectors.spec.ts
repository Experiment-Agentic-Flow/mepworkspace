import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff, TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { cloneDeep } from 'lodash';
import { CORE_TAKEOFF_FEATURE_KEY, CoreTakeoffPartialState, CoreTakeoffState } from './core-takeoff.reducer';
import { getCoreTakeoffState, getTakeoff, getTakeoffIdState } from './core-takeoff.selectors';
import { initialDetailState } from './takeoff-detail/takeoff-detail.reducer';
import { initialLaborState } from './takeoff-labor/takeoff-labor.reducer';
import { initialMeasureState } from './takeoff-measure/takeoff-measure.reducer';
import { initialPanelState } from './takeoff-panel/takeoff-panel.reducer';
import { initialPricingState } from './takeoff-pricing/takeoff-pricing.reducer';
import { features } from 'node:process';

describe('Core Takeoff Selectors', () => {
  let storeState: CoreTakeoffPartialState;
  let featureState: CoreTakeoffState;

  beforeEach(() => {
    featureState = cloneDeep({
      id: { value: null },
      detail: { ...initialDetailState },
      measure: { ...initialMeasureState },
      labor: { ...initialLaborState },
      pricing: { ...initialPricingState },
      takeoffPanel: { ...initialPanelState },
    } as CoreTakeoffState);

    storeState = {
      [CORE_TAKEOFF_FEATURE_KEY]: featureState,
    };
  });

  describe('getCoreTakeoffState', () => {
    it('should return the shared takeoff feature state', () => {
      featureState.id.value = 'id';
      featureState.measure.length = 0;
      featureState.labor.labor = 10;
      featureState.pricing.price = 100;
      featureState.detail.description = 'description';
      featureState.takeoffPanel.isTakeoffPanelOpen = true;

      const result = getCoreTakeoffState(storeState);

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
        isLinked: true,
        isLengthAndCount: false,
      };
      featureState.mode = { value: TakeoffMode.Add };
      featureState.labor = { labor: 1, laborQuantity: 100, laborTotal: 1, laborValues: {} };
      featureState.pricing = { price: 100, priceQuantity: 1, priceTotal: 100 };
      featureState.takeoffPanel = { isTakeoffPanelBusy: false, isTakeoffPanelOpen: false, contentLoadFailed: false };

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
        mode: featureState.mode.value,
        isLinked: featureState.measure.isLinked,
        isLengthAndCount: featureState.measure.isLengthAndCount,
      } as any;

      const result = getTakeoff(storeState);

      expect(result).toEqual(expectedTakeoff);
    });
  });
});
