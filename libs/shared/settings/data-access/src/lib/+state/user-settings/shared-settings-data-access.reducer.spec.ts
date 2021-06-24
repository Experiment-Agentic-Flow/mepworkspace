import { SharedSettingsDataAccessEntity } from './shared-settings-data-access.models';
import * as SharedSettingsDataAccessActions from './shared-settings-data-access.actions';
import { State, initialState, reducer } from './shared-settings-data-access.reducer';

describe('SharedSettingsDataAccess Reducer', () => {
  const createSharedSettingsDataAccessEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as SharedSettingsDataAccessEntity);

  beforeEach(() => {});

  describe('valid SharedSettingsDataAccess actions', () => {
    it('loadSharedSettingsDataAccessSuccess should return set the list of known SharedSettingsDataAccess', () => {
      const sharedSettingsDataAccess = [
        createSharedSettingsDataAccessEntity('PRODUCT-AAA'),
        createSharedSettingsDataAccessEntity('PRODUCT-zzz'),
      ];
      const action = SharedSettingsDataAccessActions.loadSharedSettingsDataAccessSuccess({ sharedSettingsDataAccess });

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
