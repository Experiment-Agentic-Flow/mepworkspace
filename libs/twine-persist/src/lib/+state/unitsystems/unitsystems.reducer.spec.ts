import { UnitsystemsLoaded, ClearUnitSystems } from './unitsystems.actions';
import { UnitsystemsState, initialStateUnitSystems, unitSystemReducer } from './unitsystems.reducer';
import { UnitSystemDto } from 'libs/twine-persist/src/lib/units/models/dto/unitsystem';

describe('Unitsystems Reducer', () => {
  const getUnitsystemsId = it => it['id'];
  let createUnitsystems;

  beforeEach(() => {
    createUnitsystems = (id: string, name = '', localizedSystemName: string): UnitSystemDto => ({
      id,
      systemName: name || `name-${id}`,
      localizedSystemName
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

    it('should clear and back to initial state', () => {
      const unitsystemss = [createUnitsystems('PRODUCT-AAA'), createUnitsystems('PRODUCT-zzz')];
      const loadAction = new UnitsystemsLoaded(unitsystemss);
      const loadResult: UnitsystemsState = unitSystemReducer(initialStateUnitSystems, loadAction);

      const action = new ClearUnitSystems();
      const result: UnitsystemsState = unitSystemReducer(loadResult, action);
      expect(result).toBe(initialStateUnitSystems);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = unitSystemReducer(undefined, action);

      expect(result).toBe(initialStateUnitSystems);
    });
  });
});
