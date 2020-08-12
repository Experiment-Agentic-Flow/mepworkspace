import {
  LicenseSingleLoaded,
  InitialFeatureFlagSuccess,
  FeatureFlagSuccess,
  NewCustomerSelection
} from './license.actions';
import { License } from '@hcworkspace/meplicense';
import { LicenseState, initialStateLicense, licenseReducer } from './license.reducer';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';

describe('License Reducer', () => {
  let createLicense;

  beforeEach(() => {
    createLicense = (id: string, uid: string, email: string, cid: string, sku: string): License => ({
      licenseId: id,
      userId: uid,
      email: email,
      customerId: cid,
      sku: sku
    });
  });

  describe('valid License actions ', () => {
    it('should return set the list of known License', () => {
      const licenses = createLicense('PRODUCT-AAA', 'uid', 'email', 'cid', 'sku');
      const action = new LicenseSingleLoaded(licenses);
      const result: LicenseState = licenseReducer(initialStateLicense, action);
      const selId: string = result.single.licenseId;

      expect(result.loaded).toBe(true);
      expect(result).toBeDefined();
      expect(selId).toBe('PRODUCT-AAA');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = licenseReducer(initialStateLicense, action);

      expect(result).toBe(initialStateLicense);
    });
  });

  it('should populate featureData from payload and set flagsLoaded true on InitialFeatureFlagSuccess action', () => {
    const expectedFlags: FeatureToggleData = <any>{
      IndirectLabor: false,
      TruestEventLog: true,
      TruEst_Application_Settings: true
    };

    const action = new InitialFeatureFlagSuccess(expectedFlags);
    const initialState = <any>{
      flagsLoaded: false,
      featureData: null
    };

    const result: LicenseState = licenseReducer(initialState, action);

    expect(result.flagsLoaded).toBeTruthy();
    expect(result.featureData).toBeDefined();
    expect(result.featureData).toEqual(expectedFlags);
  });

  it('should populate featureData from payload and set flagsLoaded true on FeatureFlagSuccess action', () => {
    const expectedFlags: FeatureToggleData = <any>{
      IndirectLabor: true,
      TruestEventLog: false,
      TruEst_Application_Settings: true
    };

    const action = new FeatureFlagSuccess(expectedFlags);
    const initialState = <any>{
      flagsByGroupLoaded: false,
      featureData: null
    };

    const result: LicenseState = licenseReducer(initialState, action);

    expect(result.flagsByGroupLoaded).toEqual(true);
    expect(result.featureData).toBeDefined();
    expect(result.featureData).toEqual(expectedFlags);
  });

  it('should reset state on NewCustomerSelection action', () => {
    const action = new NewCustomerSelection(<any>{});
    const currentState = <any>{
      loaded: true,
      customerClaimAcquired: true,
      flagsLoaded: true,
      flagsByGroupLoaded: true,
      featureData: <any>{
        IndirectLabor: true,
        TruestEventLog: false,
        TruEst_Application_Settings: true
      }
    };

    const result: LicenseState = licenseReducer(currentState, action);

    expect(result).toEqual(initialStateLicense);
  });
});
