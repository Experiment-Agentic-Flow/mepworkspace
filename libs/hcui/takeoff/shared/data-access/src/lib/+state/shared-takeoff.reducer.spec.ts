import cloneDeep from 'lodash/cloneDeep';
import * as SharedTakeoffAction from './shared-takeoff.actions';
import * as TakeoffPanelAction from './takeoff-panel/takeoff-panel.actions';
import { clearFeatureState, sharedTakeoffReducer, SharedTakeoffState } from './shared-takeoff.reducer';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { initialDetailState } from './takeoff-detail/takeoff-detail.reducer';
import { initialLaborState } from './takeoff-labor/takeoff-labor.reducer';
import { initialPricingState } from './takeoff-pricing/takeoff-pricing.reducer';
import { initialPanelState } from './takeoff-panel/takeoff-panel.reducer';
import { initialMeasureState } from './takeoff-measure/takeoff-measure.reducer';
import { initialSizeState } from './takeoff-size/takeoff-size.reducer';
import { TakeoffSize } from '@hcworkspace/hcui/takeoff/shared/model';

describe('SharedTakeoffReducer', () => {
  let state: SharedTakeoffState;

  beforeEach(() => {
    state = cloneDeep({
      id: { value: undefined },
      detail: { ...initialDetailState },
      labor: { ...initialLaborState },
      measure: { ...initialMeasureState },
      pricing: { ...initialPricingState },
      takeoffPanel: { ...initialPanelState },
      size: { ...initialSizeState },
    });
  });

  const generatePopulateState = (state) => {
    const populatedState = cloneDeep(state);
    populatedState.id = { value: 'id' } as any;
    populatedState.takeoffPanel.isTakeoffPanelBusy = true;
    populatedState.detail = { catalog: 'catalog', description: 'description', itemId: 'itemId' };
    populatedState.labor = { labor: 1, laborQuantity: 100, laborTotal: 100 };
    populatedState.measure = {
      measureType: ItemMeasureType.Count,
      count: 10,
      isTakeoffMeasureTypeReadOnly: false,
      length: null,
    };
    populatedState.pricing = { price: 1, priceQuantity: 100, priceTotal: 100 };
    populatedState.size = { firstSize: '100 cm', secondSize: '20', thirdSize: '10 DIN' } as TakeoffSize;

    return populatedState;
  };

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = sharedTakeoffReducer(state, action);

      expect(result).toEqual(state);
    });
  });

  describe('Takeoff Id reducer', () => {
    it('should initialize a new id when takeoff content is being loaded', () => {
      const result = sharedTakeoffReducer(state, SharedTakeoffAction.takeoffContentLoading({} as any));

      expect(result.id.value).toBeDefined();
    });
  });

  describe('Metareducer clearFeatureState', () => {
    [
      TakeoffPanelAction.takeoffPanelDestroyed,
      TakeoffPanelAction.takeoffPanelCancelled,
      SharedTakeoffAction.takeoffCommitSuccess,
    ].forEach((clearAction) => {
      it(`should clear the state when clear state action ${clearAction.type} type is received`, () => {
        const populatedState = generatePopulateState(state);
        const reducer = clearFeatureState(sharedTakeoffReducer);
        const reducedState = reducer(populatedState, clearAction);

        expect(reducedState).toEqual(state);
      });
    });

    it('should NOT clear the state when a regular action is received', () => {
      const populatedState = generatePopulateState(state);

      const reducer = clearFeatureState(sharedTakeoffReducer);
      const reducedState = reducer(populatedState, { type: 'action' });

      expect(reducedState).toEqual(populatedState);
    });
  });
});
