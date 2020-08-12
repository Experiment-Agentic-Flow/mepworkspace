import { License } from '@hcworkspace/meplicense';
import { licenseQuery } from './license.selectors';
import { FeatureToggleData, initialFeatureData } from '@hcworkspace/data-models/estimate-models';

describe('License Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getLicenseId = it => it['licenseId'];

  let storeState;

  beforeEach(() => {
    const createLicense = (id: string, uid: string, email: string, cid: string, sku: string): License => ({
      licenseId: id,
      userId: uid,
      email: email,
      customerId: cid,
      sku: sku
    });

    storeState = {
      license: {
        single: createLicense('PRODUCT-AAA', 'uid', 'email', 'cid', 'sku'),
        selectedId: 'PRODUCT-AAA',
        error: ERROR_MSG,
        loaded: true,
        flagsLoaded: false,
        featureFlags: undefined
      }
    };
  });

  describe('License Selectors', () => {
    it('getAllLicense() should return the list of License', () => {
      const results = licenseQuery.getAllLicense(storeState);
      const selId = getLicenseId(results);

      expect(results).toBeDefined();
      expect(selId).toBe('PRODUCT-AAA');
    });

    it('getSelectedLicense() should return the selected Entity', () => {
      const result = licenseQuery.getSelectedLicense(storeState);
      const selId = getLicenseId(result);

      expect(selId).toBe('PRODUCT-AAA');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = licenseQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getFlagsLoaded() should return the current 'flagsLoaded' status", () => {
      const result = licenseQuery.getFlagsLoaded(storeState);
      expect(result).toBe(false);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = licenseQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });

    it('featureFlagData should return the TruEst_MCAA_Labor feature flag for the current user if it has been acquired', () => {
      const features = new FeatureToggleData();
      features.TruEst_MCAA_Labor = true;
      storeState.license.flagsLoaded = true;
      storeState.license.featureData = features;
      const result = licenseQuery.featureFlagData(storeState);
      expect(result.TruEst_MCAA_Labor).toBe(true);
    });

    it('featureFlagData should return the TruEst_Schedule_Items feature flag for the current user if it has been acquired', () => {
      const features = new FeatureToggleData();
      features.TruEst_Schedule_Items = true;
      storeState.license.flagsLoaded = true;
      storeState.license.featureData = features;
      const result = licenseQuery.featureFlagData(storeState);
      expect(result.TruEst_Schedule_Items).toBe(true);
    });

    it('featureFlagData should return the feature flags if they have been loaded by group', () => {
      const features = new FeatureToggleData();
      features.TruEst_UKLicense = true;
      storeState.license.flagsByGroupLoaded = true;
      storeState.license.featureData = features;

      const result = licenseQuery.featureFlagData(storeState);

      expect(result).toEqual(features);
    });

    it('featureFlagData should return false for all feature flags if they have not yet been acquired', () => {
      storeState.license.flagsLoaded = false;
      storeState.license.flagsByGroupLoaded = false;
      const result = licenseQuery.featureFlagData(storeState);

      expect(result).toEqual(initialFeatureData);
    });
  });
});
