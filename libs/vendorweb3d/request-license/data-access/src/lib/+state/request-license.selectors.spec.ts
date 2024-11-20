import { REQUEST_LICENSE_FEATURE_KEY, RequestLicenseState } from './request-license.reducer';
import { selectRequestLicenseState, requestLicenseQuery } from './request-license.selectors';

describe('Request License Selectors', () => {
  it('selectRequestLicenseState should select the state', () => {
    const mockRequestLicenseState: RequestLicenseState = {
      requestedLicense: false,
    };

    const state = {
      [REQUEST_LICENSE_FEATURE_KEY]: mockRequestLicenseState,
    };

    const result = selectRequestLicenseState(state);
    expect(result).toBe(mockRequestLicenseState);
  });

  it('selectRequestLicenseState should select requested license', () => {
    const mockRequestLicenseState: RequestLicenseState = {
      requestedLicense: true,
    };

    const state = {
      [REQUEST_LICENSE_FEATURE_KEY]: mockRequestLicenseState,
    };

    const result = requestLicenseQuery.selectRequestLicenseData(state);
    expect(result).toBe(mockRequestLicenseState.requestedLicense);
  });
});
