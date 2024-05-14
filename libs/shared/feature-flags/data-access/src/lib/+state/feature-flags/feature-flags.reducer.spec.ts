import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';

import * as FeatureFlagsActions from './feature-flags.actions';
import { reducer, FeatureFlagsPartialState, FeatureFlagsState } from './feature-flags.reducer';

describe('Feature Flags Reducer', () => {
  let storeState;

  beforeEach(() => {
    storeState = {
      featureFlags: {
        flagsLoaded: false,
        flagsByGroupLoaded: false,
        featureFlagsData: null,
        flagEMS4: false
      },
    };
  });

  describe('Load Initial Feature Flags Success', () => {
    it('loadInitialFeatureFlagsSuccess should set flagsLoaded to true', () => {
      storeState.featureFlags.flagsLoaded = false;
      const action = FeatureFlagsActions.loadInitialFeatureFlagsSuccess({ flags: FeatureFlagsData.initialFeatureData });

      const newState: FeatureFlagsState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.flagsLoaded).toBeTruthy();
    });

    it('loadInitialFeatureFlagsSuccess should set featureFlagsData', () => {
      storeState.featureFlags.flagsLoaded = false;
      const action = FeatureFlagsActions.loadInitialFeatureFlagsSuccess({ flags: FeatureFlagsData.initialFeatureData });
      const expectedFlagsData = FeatureFlagsData.initialFeatureData;

      const newState: FeatureFlagsState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.featureFlagsData).toEqual(expectedFlagsData);
    });
  });

  describe('Load Feature Flags By Group Success', () => {
    it('loadFeatureFlagsByGroupSuccess should set flagsLoaded to true', () => {
      storeState.featureFlags.flagsByGroupLoaded = false;
      const action = FeatureFlagsActions.loadFeatureFlagsByGroupSuccess({ flags: FeatureFlagsData.initialFeatureData });

      const newState: FeatureFlagsState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.flagsByGroupLoaded).toBeTruthy();
    });

    it('loadFeatureFlagsByGroupSuccess should set featureFlagsData', () => {
      storeState.featureFlags.featureFlagsData = {};
      const action = FeatureFlagsActions.loadFeatureFlagsByGroupSuccess({ flags: FeatureFlagsData.initialFeatureData });
      const expectedFlagsData = FeatureFlagsData.initialFeatureData;

      const newState: FeatureFlagsState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.featureFlagsData).toEqual(expectedFlagsData);
    });
  });

  it('checkFlagAvailabilitySuccess should set flagEMS4 to action payload', () => {
    const action = FeatureFlagsActions.checkFlagAvailabilitySuccess({ isAvailable: true });

    const newState: FeatureFlagsState = reducer(storeState, action);

    expect(newState).toBeDefined();
    expect(newState.flagEMS4).toEqual(true);
  });
});
