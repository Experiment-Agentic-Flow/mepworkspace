import * as RequestLicenseActions from './request-license.actions';

describe('Request License Actions', () => {
  it('should set requested license action with payload', () => {
    const value = true;
    const action = RequestLicenseActions.setRequestedLicense({ value: value });
    expect(action.type).toBe('[Request License] Set Requested License');
    expect(action.value).toBe(value);
  });

  
  it('should create requestedLicenseEffectsInit action', () => {
    const action = RequestLicenseActions.requestedLicenseEffectsInit();
    expect(action.type).toBe('[Request License] Init');
  });
});
