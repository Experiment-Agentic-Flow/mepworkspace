import { licenseQuery } from './license.selectors';

describe('License Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  let storeState;

  beforeEach(() => {
    storeState = {
      license: {
        loaded: true,
        customerClaimAcquired: true,
        licenseActive: true,
        activationComplete: true,
        error: ERROR_MSG
      }
    };
  });

  describe('License Selectors', () => {
    it('license() should return the License', () => {
      const result = licenseQuery.license(storeState);

      expect(result).toBe(true);
    });

    it('customerClaimAcquired() should return the customer claim status', () => {
      const result = licenseQuery.customerClaimAcquired(storeState);

      expect(result).toBe(true);
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = licenseQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("licenseActive() should return the license active status", () => {
      const result = licenseQuery.licenseActive(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = licenseQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
