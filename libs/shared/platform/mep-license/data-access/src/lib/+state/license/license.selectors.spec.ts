import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { using } from 'jasmine-test-cases';
import { LicensePartialState, LicenseState, LICENSE_FEATURE_KEY } from './license.reducer';
import { licenseQuery } from './license.selectors';

describe('License Selectors', () => {
  let storeState: LicensePartialState;

  beforeEach(() => {
    const ERROR_MSG = 'No Error Available';
    storeState = {
      [LICENSE_FEATURE_KEY]: {
        loaded: true,
        error: ERROR_MSG,
        license: null,
        flagsLoaded: false,
        flagsByGroupLoaded: false,
        featureFlagsData: null,
      } as LicenseState,
    };
  });

  describe('License Loaded', () => {
    it("getLicenseLoaded() should return the curent 'loaded' status", () => {
      storeState[LICENSE_FEATURE_KEY].loaded = false;
      const expectedLoaded = false;

      const result = licenseQuery.getLicenseLoaded(storeState);

      expect(result).toEqual(expectedLoaded);
    });
  });

  describe('getLicense()', () => {
    it('should return the license if loaded is true', () => {
      storeState[LICENSE_FEATURE_KEY].license = {
        id: 'test_license',
      } as TrimbleLicense;
      storeState[LICENSE_FEATURE_KEY].loaded = true;
      const result = licenseQuery.getLicense(storeState);

      expect(result.id).toEqual('test_license');
    });
    it('should return null if loaded is false', () => {
      storeState[LICENSE_FEATURE_KEY].loaded = false;
      const result = licenseQuery.getLicense(storeState);

      expect(result).toEqual(null);
    });
  });

  describe('License Error', () => {
    it("getLicenseError() should get the current 'error' state", () => {
      storeState[LICENSE_FEATURE_KEY].error = 'Error text';
      const expectedError = 'Error text';

      const result = licenseQuery.getLicenseError(storeState);

      expect(result).toEqual(expectedError);
    });
  });

  describe('Flags Loaded', () => {
    it("getFlagsLoaded() should get the current 'flagsLoaded' status", () => {
      storeState[LICENSE_FEATURE_KEY].flagsLoaded = false;
      const expectedFlagsLoaded = false;

      const result = licenseQuery.getFlagsLoaded(storeState);

      expect(result).toEqual(expectedFlagsLoaded);
    });
  });

  describe('Flags By Group Loaded', () => {
    it("flagsByGroupLoaded() should get the current 'flagsByGroupLoaded' status", () => {
      storeState[LICENSE_FEATURE_KEY].flagsByGroupLoaded = false;
      const expectedFlagsByGroupLoaded = false;

      const result = licenseQuery.getFlagsLoaded(storeState);

      expect(result).toEqual(expectedFlagsByGroupLoaded);
    });
  });

  describe('Flags Data', () => {
    using
      .cases([true, false], [false, true], [true, true])
      .it(
        "getFlagsData() should get the current 'featureFlagsData' status when 'flagsLoaded' or 'flagsByGroupLoaded' are true",
        (flagsLoaded, flagsByGroupLoaded) => {
          let testFeatureFlagData = FeatureFlagsData.initialFeatureData;
          testFeatureFlagData.IndirectLabor = true;
          storeState[LICENSE_FEATURE_KEY].featureFlagsData = testFeatureFlagData;
          storeState[LICENSE_FEATURE_KEY].flagsLoaded = flagsLoaded;
          storeState[LICENSE_FEATURE_KEY].flagsByGroupLoaded = flagsByGroupLoaded;
          const expectedFeatureFlagData = testFeatureFlagData;

          const result = licenseQuery.getFlagsData(storeState);

          expect(result).toEqual(expectedFeatureFlagData);
        }
      );

    it("getFlagsData() should get the 'initialFeatureData' when 'flagsLoaded' or 'flagsByGroupLoaded' are false", () => {
      let testFeatureFlagData = FeatureFlagsData.initialFeatureData;
      testFeatureFlagData.IndirectLabor = true;
      storeState[LICENSE_FEATURE_KEY].featureFlagsData = testFeatureFlagData;
      storeState[LICENSE_FEATURE_KEY].flagsLoaded = false;
      storeState[LICENSE_FEATURE_KEY].flagsByGroupLoaded = false;
      const expectedFeatureFlagData = FeatureFlagsData.initialFeatureData;

      const result = licenseQuery.getFlagsData(storeState);

      expect(result).toEqual(expectedFeatureFlagData);
    });
  });
  describe('licenseCheckedOut()', () => {
    it('should return the true if the license is not null', () => {
      storeState[LICENSE_FEATURE_KEY].license = {} as TrimbleLicense;
      const result = licenseQuery.licenseCheckedOut(storeState);

      expect(result).toEqual(true);
    });

    it('should return false if the license is null', () => {
      storeState[LICENSE_FEATURE_KEY].license = null;
      const result = licenseQuery.licenseCheckedOut(storeState);

      expect(result).toEqual(false);
    });
  });

  [true, false].forEach((value) => {
    it('getEmsV4Flag() should get the flagEMS4 value', () => {
      storeState[LICENSE_FEATURE_KEY].flagEMS4 = value;
      const expectedFlagEMS4 = value;

      const result = licenseQuery.getEmsV4Flag(storeState);

      expect(result).toEqual(expectedFlagEMS4);
    });
  });
});
