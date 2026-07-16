import * as LicenseActions from './license.actions';

describe('License Actions', () => {
  it('should return loadLicense action', () => {
    expect(LicenseActions.loadLicense.type).toBe('[License] Load License');
  });

  it('should return licenseSelected action', () => {
    expect(LicenseActions.licenseSelected.type).toBe('[License] License Selected');
  });

  it('should return loadLicenseSuccess action', () => {
    expect(LicenseActions.loadLicenseSuccess.type).toBe('[License] Load License Success');
  });

  it('should return loadLicenseFailure action', () => {
    expect(LicenseActions.loadLicenseFailure.type).toBe('[License] Load License Failure');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.newCustomerSelection.type).toBe('[License] New Customer Selection');
  });

  it('should return sameCustomerSelection action', () => {
    expect(LicenseActions.sameCustomerSelection.type).toBe('[License] Same Customer Selection');
  });

  it('should return clearLicenseState action', () => {
    expect(LicenseActions.clearLicenseState.type).toBe('[License] Clear License State');
  });

  it('should return renewLicense action', () => {
    expect(LicenseActions.renewLicense.type).toBe('[License] Renew License');
  });

  it('should return renewLicenseSuccess action', () => {
    expect(LicenseActions.renewLicenseSuccess.type).toBe('[License] Renew License Success');
  });

  it('should return renewLicenseFailure action', () => {
    expect(LicenseActions.renewLicenseFailure.type).toBe('[License] Renew License Failure');
  });

  it('should return renewLicenseFailureCausedByInactivity action', () => {
    expect(LicenseActions.renewLicenseFailureCausedByInactivity.type).toBe(
      '[License] Renew License Failure Caused By Inactivity'
    );
  });

  it('should return deleteLicense action', () => {
    expect(LicenseActions.deleteLicense.type).toBe('[License] Delete License');
  });

  it('should return deleteLicenseSuccess action', () => {
    expect(LicenseActions.deleteLicenseSuccess.type).toBe('[License] Delete License Success');
  });

  it('should return deleteLicenseFailure action', () => {
    expect(LicenseActions.deleteLicenseFailure.type).toBe('[License] Delete License Failure');
  });

  it('should return checkFlagAvailability action', () => {
    expect(LicenseActions.checkFlagAvailability.type).toBe('[License] Check Flag Availability');
  });

  it('should return checkFlagAvailabilitySuccess action', () => {
    expect(LicenseActions.checkFlagAvailabilitySuccess.type).toBe('[License] Check Flag Availability Success');
  });
});
