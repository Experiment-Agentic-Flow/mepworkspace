import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import cloneDeep from 'lodash/cloneDeep';
import { initialPanelState } from './quantity-takeoff-panel/quantity-takeoff-panel.reducer';
import { QuantityTakeoffPartialState, QuantityTakeoffState } from './quantity-takeoff.reducer';

describe('Takeoff Selectors', () => {
  let storeState: QuantityTakeoffPartialState;
  let featureState: QuantityTakeoffState;

  beforeEach(() => {
    featureState = cloneDeep({
      id: { value: null },
      takeoffPanel: { ...initialPanelState },
    });

  });

  describe('getSharedTakeoffState', () => {
    
  });
});
