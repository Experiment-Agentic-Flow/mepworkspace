import { UnittypesLoaded } from './unittypes.actions';
import { UnittypesState, initialStateUnitType, unitTypeReducer } from './unittypes.reducer';
import { UnitTypeDto } from 'apps/twineui/src/app/dto/unittype';

describe('Unittypes Reducer', () => {
  const getUnittypesId = it => it['id'];
  let createUnittypes;

  beforeEach(() => {
    createUnittypes = (id: string, name = '', iconName: string = ''): UnitTypeDto => ({
      id,
      typeName: name || `name-${id}`,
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
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = unitTypeReducer(initialStateUnitType, action);

      expect(result).toBe(initialStateUnitType);
    });
  });
});
