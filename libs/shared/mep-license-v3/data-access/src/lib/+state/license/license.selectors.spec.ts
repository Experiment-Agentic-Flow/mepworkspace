import { licenseQuery } from './license.selectors';

describe('License Selectors', () => {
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

  describe('License Loaded', () => {
    it("getLicenseLoaded() should return the curent 'loaded' status", () => {
      storeState.license.loaded = false;
      const expectedLoaded = false;

      const result = licenseQuery.getLicenseLoaded(storeState);

      expect(result).toEqual(expectedLoaded);
    });
  });

  describe('License Error', () => {
    it("getLicenseError() should get the current 'error' state", () => {
      storeState.license.error = 'Error text';
      const expectedError = 'Error text';

      const result = licenseQuery.getLicenseError(storeState);

      expect(result).toEqual(expectedError);
    });
  });
  describe('licenseCheckedOut()', () => {
    it("should return the true if the license is not null", () => {
      storeState.license.license ={};
      const result = licenseQuery.licenseCheckedOut(storeState);

      expect(result).toEqual(true);
    });
  });
});
