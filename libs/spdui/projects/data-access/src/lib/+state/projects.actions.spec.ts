import * as DesktopProjectsActions from './projects.actions';

describe('Projects Actions', () => {
  it('should return setCustomersDirectConnectLicenseId action', () => {
    expect(DesktopProjectsActions.setCustomersDirectConnectLicenseId({ connectLicenseId: 'DummyLicense' }).type).toBe(
      '[Projects] Set Customers Direct Connect License Id'
    );
  });
});
