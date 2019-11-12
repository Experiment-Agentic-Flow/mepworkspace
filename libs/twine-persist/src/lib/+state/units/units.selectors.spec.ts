import { UnitsState } from './units.reducer';
import { unitsQuery } from './units.selectors';
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';

xdescribe('Units Selectors', () => {
  const ERROR_MSG = { id: '', message: 'No Error Available', type: '' };
  const getUnitsId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createUnits = (
      id: string,
      unit = '',
      name: string,
      abbreviations: string,
      unitSystemId: string,
      unitTypeId: string,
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
    storeState = {
      units: {
        list: createUnits('1', 'PRODUCT-AAA', 'PRODUCT-A', '', '1', '1', false, 1, 1, '1', '1', false, false),
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Units Selectors', () => {
    it('getAllUnits() should return the list of Units', () => {
      const results = unitsQuery.getAllUnits(storeState);
      const selId = getUnitsId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = unitsQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = unitsQuery.getUnitsError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
