import { unittypesQuery } from './unittypes.selectors';
import { UnitTypeDto } from 'libs/twine-persist/src/lib/units/models/dto/unittype';

describe('Unittypes Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getUnittypesId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createUnittypes = (id: string, name = '', localizedTypeName = "", iconName: string = ''): UnitTypeDto => ({
      id,
      typeName: name || `name-${id}`,
      localizedTypeName,
      iconName
    });
    storeState = {
      unittypes: {
        typeList: [createUnittypes('PRODUCT-AAA'), createUnittypes('PRODUCT-BBB'), createUnittypes('PRODUCT-CCC')],
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Unittypes Selectors', () => {
    it('getAllUnittypes() should return the list of Unittypes', () => {
      let results = unittypesQuery.getAllUnittypes(storeState);
      const selId = getUnittypesId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');

      storeState={
        unittypes:{
          ...storeState.unittypes,
          loaded: false
        }
      }
      results = unittypesQuery.getAllUnittypes(storeState);

      expect(results.length).toBe(0);
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = unittypesQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = unittypesQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
