import { LicenseLoaded } from './license.actions';
import {
  LicenseState,
  License,
  initialState,
  licenseReducer
} from './license.reducer';

describe('License Reducer', () => {
  const getLicenseId = it => it['id'];
  let createLicense;

  beforeEach(() => {
    createLicense = (id: string, name = ''): License => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('valid License actions ', () => {
    it('should return set the list of known License', () => {
      const licenses = [
        createLicense('PRODUCT-AAA'),
        createLicense('PRODUCT-zzz')
      ];
      const action = new LicenseLoaded(licenses);
      const result: LicenseState = licenseReducer(initialState, action);
      const selId: string = getLicenseId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = licenseReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
