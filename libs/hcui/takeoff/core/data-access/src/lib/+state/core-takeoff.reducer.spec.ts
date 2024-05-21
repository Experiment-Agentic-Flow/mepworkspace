import cloneDeep from 'lodash/cloneDeep';
import * as CoreTakeoffAction from './core-takeoff.actions';
import * as TakeoffPanelAction from './takeoff-panel/takeoff-panel.actions';
import { clearFeatureState, coreTakeoffReducer, CoreTakeoffState } from './core-takeoff.reducer';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { initialDetailState } from './takeoff-detail/takeoff-detail.reducer';
import { initialLaborState } from './takeoff-labor/takeoff-labor.reducer';
import { initialPricingState } from './takeoff-pricing/takeoff-pricing.reducer';
import { initialPanelState } from './takeoff-panel/takeoff-panel.reducer';
import { initialMeasureState } from './takeoff-measure/takeoff-measure.reducer';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';

describe('CoreTakeoffReducer', () => {
  let state: CoreTakeoffState;

  beforeEach(() => {
    state = cloneDeep({
      id: { value: undefined },
      mode: { value: undefined },
      detail: { ...initialDetailState },
      labor: { ...initialLaborState },
      measure: { ...initialMeasureState },
      pricing: { ...initialPricingState },
      takeoffPanel: { ...initialPanelState },
    });
  });

  const generatePopulateState = (state) => {
    const populatedState = cloneDeep(state);
    populatedState.id = { value: 'id' } as any;
    populatedState.mode = { value: TakeoffMode.Add }
    populatedState.takeoffPanel.isTakeoffPanelBusy = true;
    populatedState.detail = { catalog: 'catalog', description: 'description', itemId: 'itemId' };
    populatedState.labor = { labor: 1, laborQuantity: 100, laborTotal: 100 };
    populatedState.measure = {
      measureType: ItemMeasureType.Count,
      count: 10,
      isTakeoffMeasureReadOnly: false,
      length: null,
      isLinked: true
    };
    populatedState.pricing = { price: 1, priceQuantity: 100, priceTotal: 100 };

    return populatedState;
  };

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = coreTakeoffReducer(state, action);

      expect(result).toEqual(state);
    });
  });

  describe('Takeoff Id reducer', () => {
    it('should initialize a new id when takeoff content is being loaded', () => {
      const result = coreTakeoffReducer(state, CoreTakeoffAction.contentLoading({} as any));

      expect(result.id.value).toBeDefined();
    });

    it('should use existing id when takeoff content is being loaded for edit', () => {
      const result = coreTakeoffReducer(state, CoreTakeoffAction.contentLoadingForEdit({id: 'test-id'} as any));

      expect(result.id.value).toEqual('test-id');
    });
  });

  describe('Takeoff mode reducer', () => {
    it('should initialize the mode as "Add" when content is being loaded', () => {
      const result = coreTakeoffReducer(state, CoreTakeoffAction.contentLoading({} as any));

      expect(result.mode.value).toEqual(TakeoffMode.Add);
    });

    it('should initialize the mode as "Edit" when content is being loaded for edit', () => {
      const result = coreTakeoffReducer(state, CoreTakeoffAction.contentLoadingForEdit({} as any));

      expect(result.mode.value).toEqual(TakeoffMode.Edit);
    });
  });

  describe('Metareducer clearFeatureState', () => {
    [
      TakeoffPanelAction.panelDestroyed,
      TakeoffPanelAction.panelCancelled,
      CoreTakeoffAction.takeoffCommitSuccess,
      CoreTakeoffAction.takeoffEditSuccess,
      TakeoffPanelAction.panelClosed,
    ].forEach((clearAction) => {
      it(`should clear the state when clear state action ${clearAction.type} type is received`, () => {
        const populatedState = generatePopulateState(state);
        const reducer = clearFeatureState(coreTakeoffReducer);
        const reducedState = reducer(populatedState, clearAction);

        expect(reducedState).toEqual(state);
      });
    });

    it('should NOT clear the state when a regular action is received', () => {
      const populatedState = generatePopulateState(state);

      const reducer = clearFeatureState(coreTakeoffReducer);
      const reducedState = reducer(populatedState, { type: 'action' });

      expect(reducedState).toEqual(populatedState);
    });
  });
});
