import { licenseQuery } from './license.selectors';
import { FeatureToggleData, initialFeatureData } from '@hcworkspace/data-models/estimate-models';

describe('License Selectors', () => {
  const ERROR_MSG = 'No Error Available';

  let storeState;

  beforeEach(() => {
    storeState = {
      license: {
        selectedId: 'PRODUCT-AAA',
        error: ERROR_MSG,
        loaded: true,
        flagsLoaded: false,
        featureFlags: undefined,
        license: {
          id: "test_license",

        },
        customerClaimAcquired: true,
        licenseValid: true,
        validationComplete: true,
        trialRequestSucceeded: true,
        trialExpired: true,
        featureData: {
          TruEst_UKLicense: true
        },
        hasNewApplicationNavigation: true
      }
    };
  });


  describe('getLoaded()', () => {
    it("should return the current 'loaded' status", () => {
      const result = licenseQuery.getLoaded(storeState);
      expect(result).toBe(true);
    });
  });

  describe('getError()', () => {
    it("should return the current 'error' storeState", () => {
      const result = licenseQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });

  describe('license()', () => {
    it("should return the license if loaded is true", () => {
      const result = licenseQuery.license(storeState);

      expect(result.id).toEqual("test_license");
    });
    it("should return null if loaded is false", () => {
      storeState.license.loaded = false;
      const result = licenseQuery.license(storeState);

      expect(result).toEqual(null);
    });
  });

  describe('licenseCheckedOut()', () => {
    it("should return the true if the license is not null", () => {
      const result = licenseQuery.licenseCheckedOut(storeState);

      expect(result).toEqual(true);
    });
    it("should return false if the license is null", () => {
      storeState.license.license = null;
      const result = licenseQuery.license(storeState);

      expect(result).toEqual(null);
    });
  });

  describe('customerClaimAcquired()', () => {
    it("should return the current 'customerClaimAcquired' status", () => {
      const result = licenseQuery.customerClaimAcquired(storeState);
      expect(result).toEqual(true);
    });
  });

  describe('licenseValid()', () => {
    it("should return the current 'licenseValid' status", () => {
      const result = licenseQuery.licenseValid(storeState);
      expect(result).toEqual(true);
    });
  });

  describe('validationComplete()', () => {
    it("should return the current 'validationComplete' status", () => {
      const result = licenseQuery.validationComplete(storeState);
      expect(result).toEqual(true);
    });
  });

  describe('trialRequestSucceeded()', () => {
    it("should return the current 'trialRequestSucceeded ' status", () => {
      const result = licenseQuery.trialRequestSucceeded(storeState);
      expect(result).toEqual(true);
    });
  });

  describe('trialExpired()', () => {
    it("should return the current 'trialExpired ' status", () => {
      const result = licenseQuery.trialExpired(storeState);
      expect(result).toEqual(true);
    });
  });

  describe('featureFlagsAcquired()', () => {
    it("should return true if featureData is truthy", () => {
      const result = licenseQuery.featureFlagsAcquired(storeState);
      expect(result).toEqual(true);
    });

    it("should return false if featureData is falsy", () => {
      storeState.license.featureData = undefined;
      const result = licenseQuery.featureFlagsAcquired(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getFlagsLoaded()', () => {
    it("getFlagsLoaded() should return the current 'flagsLoaded' status", () => {
      const result = licenseQuery.getFlagsLoaded(storeState);
      expect(result).toBe(false);
    });
  });

  describe('featureFlagData()', () => {
    it('should return the TruEst_MCAA_Labor feature flag for the current user if it has been acquired', () => {
      const features = new FeatureToggleData();
      features.TruEst_MCAA_Labor = true;
      storeState.license.flagsLoaded = true;
      storeState.license.featureData = features;
      const result = licenseQuery.featureFlagData(storeState);
      expect(result.TruEst_MCAA_Labor).toBe(true);
    });

    it('should return the TruEst_Schedule_Items feature flag for the current user if it has been acquired', () => {
      const features = new FeatureToggleData();
      features.TruEst_Schedule_Items = true;
      storeState.license.flagsLoaded = true;
      storeState.license.featureData = features;
      const result = licenseQuery.featureFlagData(storeState);
      expect(result.TruEst_Schedule_Items).toBe(true);
    });

    it('should return the feature flags if they have been loaded by group', () => {
      const features = new FeatureToggleData();
      features.TruEst_UKLicense = true;
      storeState.license.flagsByGroupLoaded = true;
      storeState.license.featureData = features;

      const result = licenseQuery.featureFlagData(storeState);

      expect(result).toEqual(features);
    });

    it('should return false for all feature flags if they have not yet been acquired', () => {
      storeState.license.flagsLoaded = false;
      storeState.license.flagsByGroupLoaded = false;
      const result = licenseQuery.featureFlagData(storeState);

      expect(result).toEqual(initialFeatureData);
    });
  });

  describe('hasNewApplicationNavigation', () => {
    it("should return the current 'hasNewApplicationNavigation' flag", () => {
      const result = licenseQuery.hasNewApplicationNavigation(storeState);
      expect(result).toBe(true);
    });
  });
});
