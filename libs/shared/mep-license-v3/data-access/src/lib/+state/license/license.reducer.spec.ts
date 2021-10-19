import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
import * as LicenseActions from './license.actions';
import { LicenseState, reducer, initialState } from './license.reducer';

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
    it('CheckoutLicense should set loaded to false', () => {
      storeState.license.loaded = true;
      const action = LicenseActions.CheckoutLicense({ customerId: 'test' });

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.loaded).toBeFalsy();
    });

    it('CheckoutLicense should set error to null', () => {
      storeState.license.error = 'test';
      const action = LicenseActions.CheckoutLicense({ customerId: 'test' });

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.error).toBeNull();
    });

    it('CheckoutLicenseSuccess should return the license when it is found', () => {
      const expectedLicense: TrimbleLicense = {
        id: 'test',
        acountName: 'test',
        features: [],
        accountId: 'test',
        Uuid: 'test',
        mepLicenseExpiry: new Date(),
      };
      const action = LicenseActions.CheckoutLicenseSuccess({ license: expectedLicense });

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.license).toEqual(expectedLicense);
    });

    it('CheckoutLicenseSuccess should set loaded to true', () => {
      storeState.license.loaded = false;
      const testLicense: TrimbleLicense = {
        id: 'test',
        acountName: 'test',
        features: [],
        accountId: 'test',
        Uuid: 'test',
        mepLicenseExpiry: new Date(),
      };
      const action = LicenseActions.CheckoutLicenseSuccess({ license: testLicense });

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.loaded).toBeTruthy();
    });

    it('CheckoutLicenseFailure should set error', () => {
      const expectedError = 'test error';
      const action = LicenseActions.CheckoutLicenseFailure({ error: expectedError });

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.error).toEqual(expectedError);
    });

    it('CheckoutLicenseFailure should set loaded to false', () => {
      const action = LicenseActions.CheckoutLicenseFailure({ error: 'test' });

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.loaded).toBeFalsy();
    });

    it('should reset state on NewCustomerSelection action', () => {
      const action = LicenseActions.NewCustomerSelection(<any>{});
      const testLicense: TrimbleLicense = {
        id: 'test',
        acountName: 'test',
        features: [],
        accountId: 'test',
        Uuid: 'test',
        mepLicenseExpiry: new Date(),
      };
      const currentState = <any>{
        loaded: true,
        license: testLicense,
        licenseId: '',
        customerClaimAcquired: false,
        flagsLoaded: false,
        flagsByGroupLoaded: false,
        featureData: null,
      };

      const result: LicenseState = reducer(currentState, action);

      expect(result).toEqual(initialState);
    });

    it('should reset state on ClearLicenseState action', () => {
      const action = LicenseActions.ClearLicenseState();
      const testLicense: TrimbleLicense = {
        id: 'test',
        acountName: 'test',
        features: [],
        accountId: 'test',
        Uuid: 'test',
        mepLicenseExpiry: new Date(),
      };
      const currentState = <any>{
        loaded: true,
        license: testLicense,
        licenseId: '',
        customerClaimAcquired: false,
        flagsLoaded: false,
        flagsByGroupLoaded: false,
        featureData: null,
      };

      const result: LicenseState = reducer(currentState, action);

      expect(result).toEqual(initialState);
    });

    it('LicenseSelected should set licenseId', () => {
      storeState.license.licenseId = '123';

      const action = LicenseActions.LicenseSelected({ licenseId: 'test' });

      const newState: LicenseState = reducer(storeState, action);

      expect(newState).toBeDefined();
      expect(newState.licenseId).toEqual('test');
    });
  });
  describe('CustomerClaimAdded action ', () => {
    it('should set the customer claim aquired to true', () => {
      const action = LicenseActions.CustomerClaimAdded({ payload: true });
      const result: LicenseState = reducer(storeState, action);

      expect(result).toBeDefined();
      expect(result.customerClaimAcquired).toBe(true);
    });
  });

  describe('on InitialFeatureFlagSuccess action', () => {
    it('should populate featureData from payload and set flagsLoaded true', () => {
      const expectedFlags: FeatureToggleData = <any>{
        IndirectLabor: false,
        TruestEventLog: true,
      };

      const action = LicenseActions.InitialFeatureFlagSuccess({ payload: expectedFlags });
      const initialState = <any>{
        flagsLoaded: false,
        featureData: null,
      };

      const result: LicenseState = reducer(initialState, action);

      expect(result.flagsLoaded).toBeTruthy();
      expect(result.featureData).toBeDefined();
      expect(result.featureData).toEqual(expectedFlags);
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;

      const result = reducer(storeState, action);

      expect(result).toBe(storeState);
    });
  });
});
