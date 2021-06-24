import { SharedSettingsDataAccessEntity } from './shared-settings-data-access.models';
import { State, sharedSettingsDataAccessAdapter, initialState } from './shared-settings-data-access.reducer';
import * as SharedSettingsDataAccessSelectors from './shared-settings-data-access.selectors';

describe('SharedSettingsDataAccess Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getSharedSettingsDataAccessId = (it) => it['id'];
  const createSharedSettingsDataAccessEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as SharedSettingsDataAccessEntity);

  let state;

  beforeEach(() => {
    state = {
      sharedSettingsDataAccess: sharedSettingsDataAccessAdapter.setAll(
        [
          createSharedSettingsDataAccessEntity('PRODUCT-AAA'),
          createSharedSettingsDataAccessEntity('PRODUCT-BBB'),
          createSharedSettingsDataAccessEntity('PRODUCT-CCC'),
        ],
        {
          ...initialState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('SharedSettingsDataAccess Selectors', () => {
    it('getAllSharedSettingsDataAccess() should return the list of SharedSettingsDataAccess', () => {
      const results = SharedSettingsDataAccessSelectors.getAllSharedSettingsDataAccess(state);
      const selId = getSharedSettingsDataAccessId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelected() should return the selected Entity', () => {
      const result = SharedSettingsDataAccessSelectors.getSelected(state);
      const selId = getSharedSettingsDataAccessId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getSharedSettingsDataAccessLoaded() should return the current 'loaded' status", () => {
      const result = SharedSettingsDataAccessSelectors.getSharedSettingsDataAccessLoaded(state);

      expect(result).toBe(true);
    });

    it("getSharedSettingsDataAccessError() should return the current 'error' state", () => {
      const result = SharedSettingsDataAccessSelectors.getSharedSettingsDataAccessError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
