import { unitsystemsQuery } from './unitsystems.selectors';
import { UnitSystemDto } from 'libs/twine-persist/src/lib/units/models/dto/unitsystem';

describe('Unitsystems Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getUnitsystemsId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createUnitsystems = (id: string, name = '', localizedSystemName = ''): UnitSystemDto => ({
      id,
      systemName: name || `name-${id}`,
      localizedSystemName
    });
    storeState = {
      unitsystems: {
        systemList: [createUnitsystems('PRODUCT-AAA'), createUnitsystems('PRODUCT-BBB'), createUnitsystems('PRODUCT-CCC')],
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Unitsystems Selectors', () => {
    it('getAllUnitsystems() should return the list of Unitsystems', () => {
      let results = unitsystemsQuery.getAllUnitsystems(storeState);
      const selId = getUnitsystemsId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');

      storeState={
        unitsystems:{
          ...storeState.unitsystems,
          loaded: false
        }
      }
      results = unitsystemsQuery.getAllUnitsystems(storeState);

      expect(results.length).toBe(0);
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = unitsystemsQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = unitsystemsQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
