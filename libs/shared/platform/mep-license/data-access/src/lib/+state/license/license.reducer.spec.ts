import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';

import * as LicenseActions from './license.actions';
import { initialState, LicenseState, reducer } from './license.reducer';

describe('License Reducer', () => {
  let storeState;

  beforeEach(() => {
    const ERROR_MSG = 'No Error Available';
    storeState = {
      license: {
        loaded: true,
        error: ERROR_MSG,
        license: null,
      },
    };
  });

  describe('license reducer', () => {
    it('loadLicense should set loaded to false', () => {
      storeState.license.loaded = true;
      const action = LicenseActions.loadLicense({ customerId: 'test', licenseType: 1 });

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.loaded).toBeFalsy();
    });

    it('loadLicense should set error to null', () => {
      storeState.license.error = 'test';
      const action = LicenseActions.loadLicense({ customerId: 'test', licenseType: 1 });

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.error).toBeNull();
    });

    it('loadLicenseSuccess should return the license when it is found', () => {
      const expectedLicense: TrimbleLicense = {
        id: 'test',
        accountName: 'test',
        features: [],
        accountId: 'test',
        uuid: 'test',
        expires: new Date(),
        productSku: '',
      };
      const action = LicenseActions.loadLicenseSuccess({ license: expectedLicense });

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.license).toEqual(expectedLicense);
    });

    it('loadLicenseSuccess should set loaded to true', () => {
      storeState.license.loaded = false;
      const testLicense: TrimbleLicense = {
        id: 'test',
        accountName: 'test',
        features: [],
        accountId: 'test',
        uuid: 'test',
        expires: new Date(),
        productSku: '',
      };
      const action = LicenseActions.loadLicenseSuccess({ license: testLicense });

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.loaded).toBeTruthy();
    });

    it('loadLicenseFailure should set error', () => {
      const expectedError = 'test error';
      const action = LicenseActions.loadLicenseFailure({ error: expectedError });

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.error).toEqual(expectedError);
    });

    it('loadLicenseFailure should set loaded to false', () => {
      const action = LicenseActions.loadLicenseFailure({ error: 'test' });

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.loaded).toBeFalsy();
    });

    it('should reset state on newCustomerSelection action', () => {
      const action = LicenseActions.newCustomerSelection(<any>{});
      const testLicense: TrimbleLicense = {
        id: 'test',
        accountName: 'test',
        features: [],
        accountId: 'test',
        uuid: 'test',
        expires: new Date(),
        productSku: '',
      };

      const currentState = <any>{
        loaded: true,
        license: testLicense,
        licenseId: '',
        flagsLoaded: false,
        flagsByGroupLoaded: false,
        featureFlagsData: null,
        flagEMS4: false
      };

      const result: LicenseState = reducer(currentState, action);

      expect(result).toEqual(initialState);
    });

    it('should reset state on clearLicenseState action', () => {
      const action = LicenseActions.clearLicenseState();
      const testLicense: TrimbleLicense = {
        id: 'test',
        accountName: 'test',
        features: [],
        accountId: 'test',
        uuid: 'test',
        expires: new Date(),
        productSku: '',
      };

      const currentState = <any>{
        loaded: true,
        license: testLicense,
        licenseId: '',
        flagsLoaded: false,
        flagsByGroupLoaded: false,
        featureFlagsData: null,
        flagEMS4: false
      };

      const result: LicenseState = reducer(currentState, action);

      expect(result).toEqual(initialState);
    });

    it('licenseSelected should set licenseId', () => {
      storeState.license.licenseId = '123';

      const action = LicenseActions.licenseSelected({ licenseId: 'test' });

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.licenseId).toEqual('test');
    });
  });

  describe('Load Initial Feature Flags Success', () => {
    it('loadInitialFeatureFlagsSuccess should set flagsLoaded to true', () => {
      storeState.license.flagsLoaded = false;
      const action = LicenseActions.loadInitialFeatureFlagsSuccess({ flags: FeatureFlagsData.initialFeatureData });

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.flagsLoaded).toBeTruthy();
    });

    it('loadInitialFeatureFlagsSuccess should set featureFlagsData', () => {
      storeState.license.flagsLoaded = false;
      const action = LicenseActions.loadInitialFeatureFlagsSuccess({ flags: FeatureFlagsData.initialFeatureData });
      const expectedFlagsData = FeatureFlagsData.initialFeatureData;

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.featureFlagsData).toEqual(expectedFlagsData);
    });
  });

  describe('Load Feature Flags By Group Success', () => {
    it('loadFeatureFlagsByGroupSuccess should set flagsLoaded to true', () => {
      storeState.license.flagsByGroupLoaded = false;
      const action = LicenseActions.loadFeatureFlagsByGroupSuccess({ flags: FeatureFlagsData.initialFeatureData });

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.flagsByGroupLoaded).toBeTruthy();
    });

    it('loadFeatureFlagsByGroupSuccess should set featureFlagsData', () => {
      storeState.license.featureFlagsData = false;
      const action = LicenseActions.loadFeatureFlagsByGroupSuccess({ flags: FeatureFlagsData.initialFeatureData });
      const expectedFlagsData = FeatureFlagsData.initialFeatureData;

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.featureFlagsData).toEqual(expectedFlagsData);
    });
  });

  describe('Renew License', () => {
    it('renewLicense should set loaded to false and license to null', () => {
      const action = LicenseActions.renewLicense({ licenseId: 'test' });

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.loaded).toBeFalsy();
      expect(newState.license).toBeNull();
    });

    it('renewLicenseSuccess should set loaded to true and license to action payload', () => {
      const testLicense: TrimbleLicense = {
        id: 'test',
        accountName: 'test',
        features: [],
        accountId: 'test',
        uuid: 'test',
        expires: new Date(),
        productSku: '',
      };
      const action = LicenseActions.renewLicenseSuccess({ license: testLicense });

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.license).toEqual(testLicense);
      expect(newState.loaded).toBeTruthy();
    });
  });

  describe('Delete License', () => {
    it('deleteLicenseSuccess should set loaded to false and license to null', () => {
      const action = LicenseActions.deleteLicenseSuccess();

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.loaded).toBeFalsy();
      expect(newState.license).toBeNull();
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;

      const result = reducer(storeState, action);

      expect(result).toBe(storeState);
    });
  });

  it('checkFlagAvailabilitySuccess should set flagEMS4 to action payload', () => {
    const action = LicenseActions.checkFlagAvailabilitySuccess({ isAvailable: true });

    const newState: LicenseState = reducer(storeState, action);

    expect(newState).toBeDefined();
    expect(newState.flagEMS4).toEqual(true);
  });
});
