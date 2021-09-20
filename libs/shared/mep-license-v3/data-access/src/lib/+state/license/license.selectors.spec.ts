import { LicenseEntity } from './license.models';
import { State, licenseAdapter, initialState } from './license.reducer';
import * as LicenseSelectors from './license.selectors';

describe('License Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getLicenseId = (it) => it['id'];
  const createLicenseEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as LicenseEntity);

  let state;

  beforeEach(() => {
    state = {
      license: licenseAdapter.setAll(
        [createLicenseEntity('PRODUCT-AAA'), createLicenseEntity('PRODUCT-BBB'), createLicenseEntity('PRODUCT-CCC')],
        {
          ...initialState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('License Selectors', () => {
    it('getAllLicense() should return the list of License', () => {
      const results = LicenseSelectors.getAllLicense(state);
      const selId = getLicenseId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelected() should return the selected Entity', () => {
      const result = LicenseSelectors.getSelected(state);
      const selId = getLicenseId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLicenseLoaded() should return the current 'loaded' status", () => {
      const result = LicenseSelectors.getLicenseLoaded(state);

      expect(result).toBe(true);
    });

    it("getLicenseError() should return the current 'error' state", () => {
      const result = LicenseSelectors.getLicenseError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
