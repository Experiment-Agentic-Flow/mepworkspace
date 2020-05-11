import { UnittypesLoaded, ClearUnitTypes } from './unittypes.actions';
import { UnittypesState, initialStateUnitType, unitTypeReducer } from './unittypes.reducer';
import { UnitTypeDto } from 'libs/twine-persist/src/lib/units/models/dto/unittype';

describe('Unittypes Reducer', () => {
  const getUnittypesId = it => it['id'];
  let createUnittypes;

  beforeEach(() => {
    createUnittypes = (id: string, name = '', localizedTypeName = "", iconName: string = ''): UnitTypeDto => ({
      id,
      typeName: name || `name-${id}`,
      localizedTypeName,
      iconName
    });
  });

  describe('valid Unittypes actions ', () => {
    it('should return set the list of known Unittypes', () => {
      const unittypess = [createUnittypes('PRODUCT-AAA'), createUnittypes('PRODUCT-zzz')];
      const action = new UnittypesLoaded(unittypess);
      const result: UnittypesState = unitTypeReducer(initialStateUnitType, action);
      const selId: string = getUnittypesId(result.typeList[1]);

      expect(result.loaded).toBe(true);
      expect(result.typeList.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });

    it('should clear and back to initial state', () => {
      const unittypess = [createUnittypes('PRODUCT-AAA'), createUnittypes('PRODUCT-zzz')];
      const loadAction = new UnittypesLoaded(unittypess);
      const loadResult: UnittypesState = unitTypeReducer(initialStateUnitType, loadAction);

      const action = new ClearUnitTypes();
      const result: UnittypesState = unitTypeReducer(loadResult, action);
      expect(result).toBe(initialStateUnitType);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = unitTypeReducer(undefined, action);

      expect(result).toBe(initialStateUnitType);
    });
  });
});
