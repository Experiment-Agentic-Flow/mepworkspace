import {
  InitialFeatureFlagSuccess,
  FeatureFlagsByGroupSuccess,
  NewCustomerSelection, LicenseSelected, LicenseCheckedOut, CustomerClaimAdded, ValidateLicense, LicenseValid, ValidationError, TrialRequestSuccess, TrialRequestError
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
    it('should set the selected License id', () => {
      const licenseId = 'licenseId';
      const action = new LicenseSelected(licenseId);
      const result: LicenseState = licenseReducer(initialStateLicense, action);

      expect(result).toBeDefined();
      expect(result.loaded).toBe(true);
      expect(result.selectedId).toBe(licenseId);
    });

    it('should set the selected License', () => {
      const license = createLicense('PRODUCT-AAA', 'uid', 'email', 'cid', 'sku');
      const action = new LicenseCheckedOut(license);
      const result: LicenseState = licenseReducer(initialStateLicense, action);

      expect(result).toBeDefined();
      expect(result.loaded).toBe(true);
      expect(result.license).toBe(license);
    });

    it('should set the validate license attributes to false', () => {
      const action = new ValidateLicense();
      const result: LicenseState = licenseReducer(initialStateLicense, action);

      expect(result).toBeDefined();
      expect(result.validationComplete).toBe(false);
      expect(result.licenseValid).toBe(false);
    });

    it('should set the valid license to true', () => {
      const action = new LicenseValid();
      const result: LicenseState = licenseReducer(initialStateLicense, action);

      expect(result).toBeDefined();
      expect(result.validationComplete).toBe(true);
      expect(result.licenseValid).toBe(true);
    });

    it('should return validation error', () => {
      const action = new ValidationError();
      const result: LicenseState = licenseReducer(initialStateLicense, action);

      expect(result).toBeDefined();
      expect(result.validationComplete).toBe(true);
      expect(result.licenseValid).toBe(false);
    });
  });

  describe('CustomerClaimAdded action ', () => {
    it('should set the customer claim aquired to true', () => {
      const customerSku = 'sku';
      const action = new CustomerClaimAdded(customerSku);
      const result: LicenseState = licenseReducer(initialStateLicense, action);

      expect(result).toBeDefined();
      expect(result.customerClaimAcquired).toBe(true);
    });
  });

  describe('trial request actions ', () => {
    it('should return TrialRequestSuccesed', () => {
      const action = new TrialRequestSuccess();
      const result: LicenseState = licenseReducer(initialStateLicense, action);

      expect(result).toBeDefined();
      expect(result.trialRequestSucceeded).toBe(true);
      expect(result.trialExpired).toBe(false);
    });

    it('should return TrialRequestError', () => {
      const action = new TrialRequestError('error');
      const result: LicenseState = licenseReducer(initialStateLicense, action);

      expect(result).toBeDefined();
      expect(result.trialRequestSucceeded).toBe(false);
      expect(result.trialExpired).toBe(true);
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

    const action = new FeatureFlagsByGroupSuccess(expectedFlags);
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
