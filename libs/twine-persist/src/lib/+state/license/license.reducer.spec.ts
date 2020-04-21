import { License } from '@hcworkspace/teklalicense';
import {
  LicenseState,
  initialStateLicense,
  licenseReducer
} from './license.reducer';
import { LicenseActivated, CustomerClaimAdded, ActivateLicense, ActivateLicenseError } from './license.actions';
import { SessionToken } from '@hcworkspace/data-models/estimate-models';
import { SetToken } from '@hcworkspace/persist';

describe('License Reducer', () => {
  beforeEach(() => {
  });

  describe('valid License actions ', () => {
    it('should return set flags of License Activated', () => {
      const action = new LicenseActivated();
      const result: LicenseState = licenseReducer(initialStateLicense, action);
      const isActivationComplete: boolean = result.activationComplete;
      const isLicenseActive: boolean = result.licenseActive;

      expect(isLicenseActive).toBe(true);
      expect(isActivationComplete).toBe(true);
    });

    it('should return set flags of customer claim added', () => {
      const action = new CustomerClaimAdded();
      const result: LicenseState = licenseReducer(initialStateLicense, action);
      const isCustomerClaimAcquired: boolean = result.customerClaimAcquired;

      expect(isCustomerClaimAcquired).toBe(true);
    });

    it('should return set flags of license active', () => {
      const action = new ActivateLicense();
      const result: LicenseState = licenseReducer(initialStateLicense, action);
      const isActivationComplete: boolean = result.activationComplete;
      const isLicenseActive: boolean = result.licenseActive;

      expect(isActivationComplete).toBe(false);
      expect(isLicenseActive).toBe(false);
    });

    it('should return set flags of license active error', () => {
      const action = new ActivateLicenseError({});
      const result: LicenseState = licenseReducer(initialStateLicense, action);
      const isActivationComplete: boolean = result.activationComplete;
      const isLicenseActive: boolean = result.licenseActive;

      expect(isActivationComplete).toBe(true);
      expect(isLicenseActive).toBe(false);
    });

    it('should return obj of SetToken', () => {
      const token: SessionToken = {
        uuid: '',
        expires: '',
        accessToken: '',
        idToken: '',
        name: '',
        email: '',
        roles: null,
        jwt: ''
      }
      const action = new SetToken(token);
      const result: LicenseState = licenseReducer(initialStateLicense, action);

      expect(result).toBe(initialStateLicense);
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = licenseReducer(initialStateLicense, action);

      expect(result).toBe(initialStateLicense);
    });
  });
});
