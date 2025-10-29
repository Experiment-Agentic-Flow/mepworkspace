import {
  QuantityTakeoffState,
  quantityTakeoffReducer,
  quantityTakeoffIdReducer,
  clearPanelRelatedFeatureState,
} from './quantity-takeoff.reducer';
import { initialPanelState } from './quantity-takeoff-panel/quantity-takeoff-panel.reducer';
import { initialDetailState } from './quantity-takeoff-item-detail/quantity-takeoff-item-detail.reducer';
import * as QuantityTakeoffAction from './quantity-takeoff.actions';
import * as QuantityTakeoffPanelAction from './quantity-takeoff-panel/quantity-takeoff-panel.actions';
import { cloneDeep } from 'lodash';
import { initialQuantitiesState } from './quantity-takeoff-item-quantities/quantity-takeoff-item-quantities.reducer';
import { initialTakeoffManagerState } from './quantity-takeoff-manager/quantity-takeoff-manager.reducer';

describe('TakeoffReducer', () => {
  let state: QuantityTakeoffState;

  beforeEach(() => {
    state = cloneDeep({
      id: { value: undefined },
      quantityTakeoffItemDetails: { ...initialDetailState },
      quantityTakeoffPanel: { ...initialPanelState },
      quantityTakeoffItemQuantities: { ...initialQuantitiesState },
      quantityTakeoffManager: { ...initialTakeoffManagerState },
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = quantityTakeoffReducer(state, action);
      expect(result).toBe(state);
    });
  });

  describe('commitQuantityTakeoff', () => {
    it('should activate the quantity takeoff panel', () => {
      const result = quantityTakeoffIdReducer(state.id, QuantityTakeoffAction.activateQuantityTakeoffPanel());

      expect(result.value).toBeDefined();
    });
  });

  describe('Metareducer clearPanelRelatedFeatureState ', () => {
    [
      QuantityTakeoffPanelAction.quantityTakeoffPanelDestroyed,
      QuantityTakeoffAction.quantityTakeoffCommitSuccess,
    ].forEach((clearAction) => {
      it(`should clear the state when clear state action ${clearAction.type} type is received`, () => {
        const populatedState = generatePopulateState(state);
        const reducer = clearPanelRelatedFeatureState(quantityTakeoffReducer);
        const reducedState = reducer(populatedState, clearAction);
        expect(reducedState).toEqual(state);
      });
    });

    it('should NOT clear the state when a regular action is received', () => {
      const populatedState = generatePopulateState(state);

      const reducer = clearPanelRelatedFeatureState(quantityTakeoffReducer);
      const reducedState = reducer(populatedState, { type: 'action' });

      expect(reducedState).toEqual(populatedState);
    });
  });

  const generatePopulateState = (state) => {
    const populatedState = cloneDeep(state);
    populatedState.id = { value: 'id' } as any;
    populatedState.quantityTakeoffItemDetails = { itemDescription: 'description', itemType: 1 };
    populatedState.quantityTakeoffPanel = { isQuantityTakeoffPanelOpen: true };
    populatedState.quantityTakeoffManager = {
      selectedRowTakeoffItem: undefined,
      isTakeoffManagerLoaded: false,
      currentGridState: undefined,
      isGridEdited: false,
      objects3DToBeHighlighted: undefined,
      isPropertyChangesetRemoved: undefined,
      propertyCellDataToReset: undefined,
      isDrawingSelected: false,
      quantityTakeoffIdsForDeletion: undefined,
      isTakeoffItemDeleted: undefined,
      show3DView: true,
      isQuantityTakeoffLoading: false,
      connectModelsDataProcessed: false,
      isElementResetting: false,
      fieldsToProject: undefined,
      addManualElementToItem: null,
    };

    return populatedState;
  };
});
