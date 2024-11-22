import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import { using } from 'jasmine-test-cases';
import { FEATURE_FLAGS_FEATURE_KEY, FeatureFlagsPartialState, FeatureFlagsState } from './feature-flags.reducer';
import { featureFlagsQuery } from './feature-flags.selectors';

describe('Feature Flags Selectors', () => {
  let storeState: FeatureFlagsPartialState;

  beforeEach(() => {
    storeState = {
      [FEATURE_FLAGS_FEATURE_KEY]: {
        loaded: true,
        flagsLoaded: false,
        flagsByGroupLoaded: false,
        featureFlagsData: null,
        flagEMS4: false,
      } as FeatureFlagsState,
    };
  });

  describe('Flags Loaded', () => {
    it("getFlagsLoaded() should get the current 'flagsLoaded' status", () => {
      storeState[FEATURE_FLAGS_FEATURE_KEY].flagsLoaded = false;
      const expectedFlagsLoaded = false;

      const result = featureFlagsQuery.getFlagsLoaded(storeState);

      expect(result).toEqual(expectedFlagsLoaded);
    });
  });

  describe('Flags By Group Loaded', () => {
    it("flagsByGroupLoaded() should get the current 'flagsByGroupLoaded' status", () => {
      storeState[FEATURE_FLAGS_FEATURE_KEY].flagsByGroupLoaded = false;
      const expectedFlagsByGroupLoaded = false;

      const result = featureFlagsQuery.getFlagsLoaded(storeState);

      expect(result).toEqual(expectedFlagsByGroupLoaded);
    });
  });

  describe('Flags Data', () => {
    [
      [true, false],
      [false, true],
      [true, true],
    ].forEach(([flagsLoaded, flagsByGroupLoaded]) => {
      it(`getFlagsData() should get the current 'featureFlagsData' status when 'flagsLoaded' is ${flagsLoaded} or 'flagsByGroupLoaded' is ${flagsByGroupLoaded}`, () => {
        let testFeatureFlagData = { ...FeatureFlagsData.initialFeatureData };
        testFeatureFlagData.IndirectLabor = true;
        storeState[FEATURE_FLAGS_FEATURE_KEY].featureFlagsData = testFeatureFlagData;
        storeState[FEATURE_FLAGS_FEATURE_KEY].flagsLoaded = flagsLoaded;
        storeState[FEATURE_FLAGS_FEATURE_KEY].flagsByGroupLoaded = flagsByGroupLoaded;
        const expectedFeatureFlagData = testFeatureFlagData;

        const result = featureFlagsQuery.getFlagsData(storeState);

        expect(result).toEqual(expectedFeatureFlagData);
      });
    });

    it("getFlagsData() should get the 'initialFeatureData' when 'flagsLoaded' or 'flagsByGroupLoaded' are false", () => {
      let testFeatureFlagData = FeatureFlagsData.initialFeatureData;
      testFeatureFlagData.IndirectLabor = true;
      storeState[FEATURE_FLAGS_FEATURE_KEY].featureFlagsData = testFeatureFlagData;
      storeState[FEATURE_FLAGS_FEATURE_KEY].flagsLoaded = false;
      storeState[FEATURE_FLAGS_FEATURE_KEY].flagsByGroupLoaded = false;
      const expectedFeatureFlagData = FeatureFlagsData.initialFeatureData;

      const result = featureFlagsQuery.getFlagsData(storeState);

      expect(result).toEqual(expectedFeatureFlagData);
    });
  });

  [true, false].forEach((value) => {
    it('getEmsV4Flag() should get the flagEMS4 value', () => {
      storeState[FEATURE_FLAGS_FEATURE_KEY].flagEMS4 = value;
      const expectedFlagEMS4 = value;

      const result = featureFlagsQuery.getEmsV4Flag(storeState);

      expect(result).toEqual(expectedFlagEMS4);
    });
  });
});
