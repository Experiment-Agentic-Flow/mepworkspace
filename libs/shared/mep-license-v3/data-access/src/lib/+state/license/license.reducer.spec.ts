import { LicenseEntity } from './license.models';
import * as LicenseActions from './license.actions';
import { State, initialState, reducer } from './license.reducer';

describe('License Reducer', () => {
  const createLicenseEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as LicenseEntity);

  beforeEach(() => {});

  describe('valid License actions', () => {
    it('loadLicenseSuccess should return set the list of known License', () => {
      const license = [createLicenseEntity('PRODUCT-AAA'), createLicenseEntity('PRODUCT-zzz')];
      const action = LicenseActions.loadLicenseSuccess({ license });

      const result: State = reducer(initialState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
