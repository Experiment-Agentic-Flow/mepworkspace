import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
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

  describe('getLicense()', () => {
    it('should return the license account id if loaded', () => {
      storeState[LICENSE_FEATURE_KEY].license = {
        accountId: 'test_account_id',
      } as TrimbleLicense;
      storeState[LICENSE_FEATURE_KEY].loaded = true;
      const result = licenseQuery.getLicenseAccountId(storeState);

      expect(result).toEqual('test_account_id');
    });

    it('should return undefined if license is not loaded', () => {
      storeState[LICENSE_FEATURE_KEY].license = {
        accountId: 'test_account_id',
      } as TrimbleLicense;
      storeState[LICENSE_FEATURE_KEY].loaded = false;
      const result = licenseQuery.getLicenseAccountId(storeState);

      expect(result).toEqual(undefined);
    });
  });
});
