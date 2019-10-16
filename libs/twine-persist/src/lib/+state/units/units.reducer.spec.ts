import { UnitsLoaded } from './units.actions';
import { UnitsState, Entity, initialStateUnits, reducer } from './units.reducer';

describe('Units Reducer', () => {
  const getUnitsId = it => it['id'];
  let createUnits;

  beforeEach(() => {
    createUnits = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('valid Units actions ', () => {
    it('should return set the list of known Units', () => {
      const unitss = [createUnits('PRODUCT-AAA'), createUnits('PRODUCT-zzz')];
      const action = new UnitsLoaded(unitss);
      const result: UnitsState = reducer(initialStateUnits, action);
      const selId: string = getUnitsId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = reducer(initialStateUnits, action);

      expect(result).toBe(initialStateUnits);
    });
  });
});
