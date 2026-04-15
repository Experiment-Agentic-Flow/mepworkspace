import { cloneDeep } from 'lodash';
import * as CoreTakeoffAction from './core-takeoff.actions';
import * as TakeoffPanelAction from './takeoff-panel/takeoff-panel.actions';
import { clearFeatureState, coreTakeoffReducer, CoreTakeoffState, preserveMeasureOnExternalCommit } from './core-takeoff.reducer';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { initialDetailState } from './takeoff-detail/takeoff-detail.reducer';
import { initialLaborState } from './takeoff-labor/takeoff-labor.reducer';
import { initialPricingState } from './takeoff-pricing/takeoff-pricing.reducer';
import { initialPanelState } from './takeoff-panel/takeoff-panel.reducer';
import { initialMeasureState } from './takeoff-measure/takeoff-measure.reducer';
import { initialStatusState } from './takeoff-context/takeoff-context.reducer';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';

describe('CoreTakeoffReducer', () => {
  let state: CoreTakeoffState;

  beforeEach(() => {
    state = cloneDeep({
      id: { value: undefined },
      mode: { value: undefined, isTwoStage: false },
      context: { ...initialStatusState },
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
    populatedState.mode = { value: TakeoffMode.Add, isTwoStage: false };
    populatedState.takeoffPanel.isTakeoffPanelBusy = true;
    populatedState.detail = { catalog: 'catalog', description: 'description', itemId: 'itemId' };
    populatedState.labor = { labor: 1, laborQuantity: 100, laborTotal: 100 };
    populatedState.measure = {
      measureType: ItemMeasureType.Count,
      count: 10,
      isTakeoffMeasureReadOnly: false,
      length: null,
      isLinked: true,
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
      const result = coreTakeoffReducer(state, CoreTakeoffAction.contentLoadingForEdit({ id: 'test-id' } as any));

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

    it('should set isTwoStage to true when isTwoStageCommit is true on contentLoading', () => {
      const result = coreTakeoffReducer(
        state,
        CoreTakeoffAction.contentLoading({ catalog: 'test', itemId: 'item-1', isTwoStageCommit: true })
      );

      expect(result.mode.isTwoStage).toBe(true);
    });

    it('should set isTwoStage to false when isTwoStageCommit is not provided', () => {
      const result = coreTakeoffReducer(
        state,
        CoreTakeoffAction.contentLoading({ catalog: 'test', itemId: 'item-1' })
      );

      expect(result.mode.isTwoStage).toBe(false);
    });

    it('should set isTwoStage to false on contentLoadingForEdit', () => {
      state.mode.isTwoStage = true;
      const result = coreTakeoffReducer(state, CoreTakeoffAction.contentLoadingForEdit({ id: 'test-id' } as any));

      expect(result.mode.isTwoStage).toBe(false);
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

  describe('Metareducer preserveMeasureOnExternalCommit', () => {
    it('should block updateTakeoffCount when isTwoStageCommit and isLinkedMeasureCommitted', () => {
      const populatedState = generatePopulateState(state);
      populatedState.context = { isTwoStageCommit: true, isLinkedMeasureCommitted: true };

      const reducer = preserveMeasureOnExternalCommit(coreTakeoffReducer);
      const reducedState = reducer(populatedState, CoreTakeoffAction.updateTakeoffCount({ quantity: 99 }));

      expect(reducedState).toEqual(populatedState);
    });

    it('should block updateTakeoffLength when isTwoStageCommit and isLinkedMeasureCommitted', () => {
      const populatedState = generatePopulateState(state);
      populatedState.context = { isTwoStageCommit: true, isLinkedMeasureCommitted: true };

      const reducer = preserveMeasureOnExternalCommit(coreTakeoffReducer);
      const reducedState = reducer(populatedState, CoreTakeoffAction.updateTakeoffLength({ quantity: 99 }));

      expect(reducedState).toEqual(populatedState);
    });

    it('should allow updateTakeoffCount when isTwoStageCommit is false', () => {
      const populatedState = generatePopulateState(state);
      populatedState.context = { isTwoStageCommit: false, isLinkedMeasureCommitted: true };

      const reducer = preserveMeasureOnExternalCommit(coreTakeoffReducer);
      const reducedState = reducer(populatedState, CoreTakeoffAction.updateTakeoffCount({ quantity: 99 }));

      expect(reducedState.measure.count).toEqual(99);
    });

    it('should allow updateTakeoffCount when isLinkedMeasureCommitted is false', () => {
      const populatedState = generatePopulateState(state);
      populatedState.context = { isTwoStageCommit: true, isLinkedMeasureCommitted: false };

      const reducer = preserveMeasureOnExternalCommit(coreTakeoffReducer);
      const reducedState = reducer(populatedState, CoreTakeoffAction.updateTakeoffCount({ quantity: 99 }));

      expect(reducedState.measure.count).toEqual(99);
    });

    it('should pass through non-measure-update actions even when isTwoStageCommit and isLinkedMeasureCommitted', () => {
      const populatedState = generatePopulateState(state);
      populatedState.context = { isTwoStageCommit: true, isLinkedMeasureCommitted: true };

      const reducer = preserveMeasureOnExternalCommit(coreTakeoffReducer);
      const reducedState = reducer(populatedState, CoreTakeoffAction.cancelTakeoff());

      expect(reducedState).toEqual(coreTakeoffReducer(populatedState, CoreTakeoffAction.cancelTakeoff()));
    });
  });
});
