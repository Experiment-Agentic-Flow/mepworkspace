import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import cloneDeep from 'lodash/cloneDeep';
import { TAKEOFF_FEATURE_KEY, TakeoffPartialState, TakeoffState } from './takeoff.reducer';
import { getTakeoff, getTakeoffIdState } from './takeoff.selectors';
import { initialPanelState } from './takeoff-panel/takeoff-panel.reducer';

describe('Takeoff Selectors', () => {
  let storeState: TakeoffPartialState;
  let featureState: TakeoffState;

  beforeEach(() => {
    featureState = cloneDeep({
      id: { value: null },
      takeoffPanel: { ...initialPanelState },
    });

  });

  describe('getSharedTakeoffState', () => {
    
  });
});
