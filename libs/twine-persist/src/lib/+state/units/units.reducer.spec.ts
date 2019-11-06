import { UnitsLoaded } from './units.actions';
import { UnitsState, initialStateUnits, unitsReducer } from './units.reducer';
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';

xdescribe('Units Reducer', () => {
  const getUnitsId = it => it['id'];
  let createUnits;

  beforeEach(() => {
    createUnits = (
      id: string,
      unit = '',
      name: string,
      unitSystemId: string,
      unitTypeId: string,
      abbreviations: string[],
      isDefault: boolean,
      sourceValue: number,
      targetValue: number,
      defaultConversionUnitID: string,
      targetUnitID: string,
      isDeleted: boolean,
      isBaseUnit: boolean
    ): UnitDto => ({
      id,
      unit,
      name,
      abbreviations,
      unitSystemId,
      unitTypeId,
      isDefault,
      sourceValue,
      targetValue,
      defaultConversionUnitID,
      targetUnitID,
      isDeleted,
      isBaseUnit
    });
  });

  describe('valid Units actions ', () => {
    it('should return set the list of known Units', () => {
      const unitss = [createUnits('PRODUCT-AAA'), createUnits('PRODUCT-zzz')];
      const action = new UnitsLoaded(unitss);
      const result: UnitsState = unitsReducer(initialStateUnits, action);
      const selId: string = getUnitsId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = unitsReducer(initialStateUnits, action);
      expect(result).toBe(initialStateUnits);
    });
  });
});
