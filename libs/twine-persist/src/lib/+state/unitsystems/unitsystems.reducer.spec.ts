import { UnitsystemsLoaded } from './unitsystems.actions';
import { UnitsystemsState, initialStateUnitSystems, unitSystemReducer } from './unitsystems.reducer';
import { UnitSystemDto } from 'apps/twineui/src/app/dto/unitsystem';

describe('Unitsystems Reducer', () => {
  const getUnitsystemsId = it => it['id'];
  let createUnitsystems;

  beforeEach(() => {
    createUnitsystems = (id: string, name = ''): UnitSystemDto => ({
      id,
      systemName: name || `name-${id}`
    });
  });

  describe('valid Unitsystems actions ', () => {
    it('should return set the list of known Unitsystems', () => {
      const unitsystemss = [createUnitsystems('PRODUCT-AAA'), createUnitsystems('PRODUCT-zzz')];
      const action = new UnitsystemsLoaded(unitsystemss);
      const result: UnitsystemsState = unitSystemReducer(initialStateUnitSystems, action);
      const selId: string = getUnitsystemsId(result.systemList[1]);

      expect(result.loaded).toBe(true);
      expect(result.systemList.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = unitSystemReducer(initialStateUnitSystems, action);

      expect(result).toBe(initialStateUnitSystems);
    });
  });
});
