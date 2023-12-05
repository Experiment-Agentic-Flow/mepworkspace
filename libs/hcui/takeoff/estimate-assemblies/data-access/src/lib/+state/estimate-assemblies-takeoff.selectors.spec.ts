import cloneDeep from 'lodash/cloneDeep';
import {
  ESTIMATE_ASSEMBLIES_TAKEOFF_FEATURE_KEY,
  EstimateAssembliesTakeoffPartialState,
  EstimateAssembliesTakeoffState,
  initialState,
} from './estimate-assemblies-takeoff.reducer';
import * as EstimateAssembliesTakeoffSelectors from './estimate-assemblies-takeoff.selectors';

describe('EstimateAssembliesTakeoff Selectors', () => {
  let featureState: EstimateAssembliesTakeoffState;
  let storeState: EstimateAssembliesTakeoffPartialState;

  beforeEach(() => {
    featureState = cloneDeep(initialState);
    storeState = { [ESTIMATE_ASSEMBLIES_TAKEOFF_FEATURE_KEY]: featureState };
  });

  describe('EstimateAssembliesTakeoff Selectors', () => {
    it('should select the feature state', () => {
      const result = EstimateAssembliesTakeoffSelectors.getEstimateAssembliesTakeoffState(storeState);

      expect(result).toEqual(featureState);
    });
  });

  it("getIsDisplayTakeoffEstimateAssembliesPanel() should return the current 'isDisplayTakeoffEstimateAssembliesPanel' state", () => {
    storeState.estimateAssembliesTakeoff.isDisplayTakeoffEstimateAssembliesPanel = false;
    const result1 = EstimateAssembliesTakeoffSelectors.getIsDisplayTakeoffEstimateAssembliesPanel(storeState);
    expect(result1).toEqual(false);

    const state2 = {
      estimateAssembliesTakeoff: {
        ...initialState,
        isDisplayTakeoffEstimateAssembliesPanel: true,
      },
    };

    state2.estimateAssembliesTakeoff.isDisplayTakeoffEstimateAssembliesPanel = true;
    const result2 = EstimateAssembliesTakeoffSelectors.getIsDisplayTakeoffEstimateAssembliesPanel(state2);
    expect(result2).toEqual(true);
  });
});
