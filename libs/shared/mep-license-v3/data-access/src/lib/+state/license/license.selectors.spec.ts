import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import { using } from 'jasmine-test-cases';
import { licenseQuery } from './license.selectors';



describe('License Selectors', () => {
  let storeState;

  beforeEach(() => {
    const ERROR_MSG = 'No Error Available';
    storeState = {
      license: {
        loaded: true,
        error: ERROR_MSG,
        license: null,
        flagsLoaded: false,
        flagsByGroupLoaded: false,
        featureFlagsData: null,
      },
    };
  });

  describe('License Loaded', () => {
    it("getLicenseLoaded() should return the curent 'loaded' status", () => {
      storeState.license.loaded = false;
      const expectedLoaded = false;

      const result = licenseQuery.getLicenseLoaded(storeState);

      expect(result).toEqual(expectedLoaded);
    });
  });

  describe('getLoaded()', () => {
    it("should return the current 'loaded' status", () => {
      const result = licenseQuery.getLoaded(storeState);
      expect(result).toBe(true);
    });
  });

  describe('getLicense()', () => {
    it('should return the license if loaded is true', () => {
      storeState.license.license = {
        id: 'test_license',
      };
      storeState.license.loaded = true;
      const result = licenseQuery.getLicense(storeState);

      expect(result.id).toEqual('test_license');
    });
    it('should return null if loaded is false', () => {
      storeState.license.loaded = false;
      const result = licenseQuery.getLicense(storeState);

      expect(result).toEqual(null);
    });
  });

  describe('License Error', () => {
    it("getLicenseError() should get the current 'error' state", () => {
      storeState.license.error = 'Error text';
      const expectedError = 'Error text';

      const result = licenseQuery.getLicenseError(storeState);

      expect(result).toEqual(expectedError);
    });
  });

  describe('Flags Loaded', () => {
    it("getFlagsLoaded() should get the current 'flagsLoaded' status", () => {
      storeState.license.flagsLoaded = false;
      const expectedFlagsLoaded = false;

      const result = licenseQuery.getFlagsLoaded(storeState);

      expect(result).toEqual(expectedFlagsLoaded);
    });
  });

  describe('Flags By Group Loaded', () => {
    it("flagsByGroupLoaded() should get the current 'flagsByGroupLoaded' status", () => {
      storeState.license.flagsByGroupLoaded = false;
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
          storeState.license.featureFlagsData = testFeatureFlagData;
          storeState.license.flagsLoaded = flagsLoaded;
          storeState.license.flagsByGroupLoaded = flagsByGroupLoaded;
          const expectedFeatureFlagData = testFeatureFlagData;

          const result = licenseQuery.getFlagsData(storeState);

          expect(result).toEqual(expectedFeatureFlagData);
        }
      );

    it("getFlagsData() should get the 'initialFeatureData' when 'flagsLoaded' or 'flagsByGroupLoaded' are false", () => {
      let testFeatureFlagData = FeatureFlagsData.initialFeatureData;
      testFeatureFlagData.IndirectLabor = true;
      storeState.license.featureFlagsData = testFeatureFlagData;
      storeState.license.flagsLoaded = false;
      storeState.license.flagsByGroupLoaded = false;
      const expectedFeatureFlagData = FeatureFlagsData.initialFeatureData;

      const result = licenseQuery.getFlagsData(storeState);

      expect(result).toEqual(expectedFeatureFlagData);
    });
  });
  describe('licenseCheckedOut()', () => {
    it('should return the true if the license is not null', () => {
      storeState.license.license = {};
      const result = licenseQuery.licenseCheckedOut(storeState);

      expect(result).toEqual(true);
    });

    it('should return false if the license is null', () => {
      storeState.license.license = null;
      const result = licenseQuery.licenseCheckedOut(storeState);

      expect(result).toEqual(false);
    });
  });
});
