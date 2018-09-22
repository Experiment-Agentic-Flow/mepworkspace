import { License, LicenseState } from './license.reducer';
import { licenseQuery } from './license.selectors';

describe('License Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getLicenseId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createLicense = (id: string, uid: string, email: string, cid: string, sku: string): License => ({
      licenseId: id,
      userId: uid,
      email: email,
      customerId: cid,
      sku: sku
    });

    // const createLicense = (id: string, name = ''): License => ({
    //   id,
    //   name: name || `name-${id}`
    // });
    storeState = {
      license: {
        list: [
          createLicense('PRODUCT-AAA', 'uid', 'email', 'cid', 'sku'),
        ],
        selectedId: 'PRODUCT-AAA',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('License Selectors', () => {
    it('getAllLicense() should return the list of License', () => {
      const results = licenseQuery.getAllLicense(storeState);
      const selId = getLicenseId(results[1]);

      expect(results).toBeDefined();
      expect(selId).toBe('PRODUCT-AAA');
    });

    it('getSelectedLicense() should return the selected Entity', () => {
      const result = licenseQuery.getSelectedLicense(storeState);
      const selId = getLicenseId(result);

      expect(selId).toBe('PRODUCT-AAA');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = licenseQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = licenseQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
