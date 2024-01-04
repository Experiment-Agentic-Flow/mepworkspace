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

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.sameCustomerSelection.type).toBe('[License] Same Customer Selection');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.clearLicenseState.type).toBe('[License] Clear License State');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.loadInitialFeatureFlags.type).toBe('[License] Load Initial Feature Flags');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.loadInitialFeatureFlagsSuccess.type).toBe('[License] Load Initial Feature Flags Success');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.loadFeatureFlagsByGroup.type).toBe('[License] Load Feature Flags By Group');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.loadFeatureFlagsByGroups.type).toBe('[License] Load Feature Flags By Groups');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.loadFeatureFlagsByGroupSuccess.type).toBe('[License] Load Feature Flags By Group Success');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.loadFeatureFlagsFailure.type).toBe('[License] Load Feature Flags Failure');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.renewLicense.type).toBe('[License] Renew License');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.renewLicenseSuccess.type).toBe('[License] Renew License Success');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.renewLicenseFailure.type).toBe('[License] Renew License Failure');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.renewLicenseFailureCausedByInactivity.type).toBe('[License] Renew License Failure Caused By Inactivity');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.deleteLicense.type).toBe('[License] Delete License');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.deleteLicenseSuccess.type).toBe('[License] Delete License Success');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.deleteLicenseFailure.type).toBe('[License] Delete License Failure');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.checkFlagAvailability.type).toBe('[License] Check Flag Availability');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.checkFlagAvailabilitySuccess.type).toBe('[License] Check Flag Availability Success');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.initializeCustomerIdSuccess.type).toBe('[License] Initialize Customer Id Success');
  });

  it('should return newCustomerSelection action', () => {
    expect(LicenseActions.initializeCustomerIdFailure.type).toBe('[License] Initialize Customer Id Failure');
  });

});
