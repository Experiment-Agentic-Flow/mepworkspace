import { UnitsState } from './units.reducer';
import { unitsQuery } from './units.selectors';
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';

describe('Units Selectors', () => {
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
      definition: string,
      defaultConversionUnitID: string,
      isDeleted: boolean,
      isBaseUnit: boolean
    ): UnitDto => ({
      id,
      unit,
      name,
      abbreviations,
      unitSystemId,
      unitTypeId,
      definition,
      isDefault,
      defaultConversionUnitID,
      isDeleted,
      isBaseUnit
    });
    storeState = {
      units: {
        list: [createUnits('1', 'PRODUCT-AAA', 'PRODUCT-A', '', '1', '1', false, '', '1', false, false),
        createUnits('PRODUCT-BBB', 'PRODUCT-BBB', 'PRODUCT-B', '', '1', '1', false, '', '1', false, false),
        createUnits('PRODUCT-CCC', 'PRODUCT-CCC', 'PRODUCT-C', '', '1', '1', false, '', '1', false, false)],
        error: ERROR_MSG,
        loaded: true,
        deletedUnitId: undefined,
        restoredUnitId: undefined,
        created: undefined,
        createdId: undefined
      }
    };
  });

  describe('Units Selectors', () => {
    it('getAllUnits() should return the list of Units', () => {
      let results = unitsQuery.getAllUnits(storeState);
      const selId = getUnitsId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');

      storeState = {
        units: {
          ...storeState.units,
          loaded: false
        }
      }
      results = unitsQuery.getAllUnits(storeState);

      expect(results.length).toBe(0);
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = unitsQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getUnitsError() should return the current 'error' storeState", () => {
      const result = unitsQuery.getUnitsError(storeState);

      expect(result).toBe(ERROR_MSG);
    });

    it("getDeletedUnit() should return the current 'deletedUnitId' storeState", () => {
      let result = unitsQuery.getDeletedUnit(storeState);
      expect(result).toBeUndefined();
      storeState = {
        units: {
          ...storeState.units,
          deletedUnitId: '2'
        }
      }
      result = unitsQuery.getDeletedUnit(storeState);
      expect(result).toBe('2');
    });

    it("getRestoredUnit() should return the current 'restoreUnitId' storeState", () => {
      let result = unitsQuery.getRestoredUnit(storeState);
      expect(result).toBeUndefined();
      storeState = {
        units: {
          ...storeState.units,
          restoredUnitId: '2'
        }
      }
      result = unitsQuery.getRestoredUnit(storeState);
      expect(result).toBe('2');
    });

    it("getCreatedId() should return the current 'createdId' storeState", () => {
      let result = unitsQuery.getCreatedId(storeState);
      expect(result).toBeUndefined();
      storeState = {
        units: {
          ...storeState.units,
          createdId: storeState.units.list[1].id
        }
      }
      result = unitsQuery.getCreatedId(storeState);
      expect(result).toBe('PRODUCT-BBB');
    });

    it("getCreated() should return the current 'created' storeState", () => {
      let result = unitsQuery.getCreated(storeState);
      expect(result).toBeUndefined();
      storeState = {
        units: {
          ...storeState.units,
          created: storeState.units.list[0]
        }
      }
      result = unitsQuery.getCreated(storeState);
      expect(result.id).toBe('1');
    });
  });
});
