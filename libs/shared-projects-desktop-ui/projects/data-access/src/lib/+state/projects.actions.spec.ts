import * as fromProjects from './projects.actions';

describe('Projects Actions', () => {
  it('should return setCustomersDirectConnectLicenseId action', () => {
    expect(fromProjects.setCustomersDirectConnectLicenseId({ connectLicenseId: '' }).type).toBe(
      '[Projects] Set Customers Direct Connect License Id'
    );
  });
});
