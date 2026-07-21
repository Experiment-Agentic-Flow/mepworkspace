import { UnitDto } from '../models/dto/unit-dto';
import { unitsQuery } from './units.selectors';

describe('unitsQuery', () => {
  const ERROR_MSG = { id: '', message: 'No Error Available', type: '' };
  let storeState;

  beforeEach(() => {
    const createUnits = (
      id: string,
      //unit = '',
      code = ' ',
      name: string,
      //abbreviations: string,
      unitSystemId: string,
      unitTypeId: string,
      isDefault: boolean,
      definition: string,
      //defaultConversionUnitID: string,
      defaultConversionUnitCode: string,
      dimensionLength: number,
      dimensionTime: number,
      dimensionWeight: number,
      dimensionMoney: number,
      convertMultiply: number,
      convertDivide: number,
      unitSystemIndex: number,
      aliasCodes: string,
      isDeleted: boolean,
      isBaseUnit: boolean
    ): UnitDto => ({
      id,
      //unit,
      code,
      name,
      //abbreviations,
      unitSystemId,
      unitTypeId,
      definition,
      isDefault,
      //defaultConversionUnitID,
      defaultConversionUnitCode,
      dimensionLength,
      dimensionTime,
      dimensionWeight,
      dimensionMoney,
      convertMultiply,
      convertDivide,
      unitSystemIndex,
      aliasCodes,
      isDeleted,
      isBaseUnit,
    });

    storeState = {
      units: {
        unitsList: [
          createUnits(
            '1',
            'PRODUCT-AAA',
            'PRODUCT-A',
            '1',
            '1',
            false,
            '',
            'PRODUCT-AAA',
            0,
            0,
            0,
            0,
            1,
            1,
            0,
            '',
            false,
            false
          ),
          createUnits(
            '2',
            'PRODUCT-BBB',
            'PRODUCT-B',
            '1',
            '1',
            false,
            '',
            'PRODUCT-BBB',
            0,
            0,
            0,
            0,
            1,
            1,
            0,
            '',
            false,
            false
          ),
          createUnits(
            '3',
            'PRODUCT-CCC',
            'PRODUCT-C',
            '1',
            '1',
            false,
            '',
            'PRODUCT-CCC',
            0,
            0,
            0,
            0,
            1,
            1,
            0,
            '',
            false,
            false
          ),
        ],
        unitOfMeasureAndMetadataError: ERROR_MSG,
        unitsLoaded: true,
        deletedUnitId: undefined,
        restoredUnitId: undefined,
        created: undefined,
        createdId: undefined,
      },
    };
  });

  describe('getDeletedUnit', () => {
    it("should return the current 'deletedUnitId' storeState", () => {
      let result = unitsQuery.getDeletedUnit(storeState);
      expect(result).toBeUndefined();
      storeState = {
        units: {
          ...storeState.units,
          deletedUnitId: '2',
        },
      };
      result = unitsQuery.getDeletedUnit(storeState);
      expect(result).toBe('2');
    });
  });

  describe('getRestoredUnit', () => {
    it("should return the current 'restoreUnitId' storeState", () => {
      let result = unitsQuery.getRestoredUnit(storeState);
      expect(result).toBeUndefined();
      storeState = {
        units: {
          ...storeState.units,
          restoredUnitId: '2',
        },
      };
      result = unitsQuery.getRestoredUnit(storeState);
      expect(result).toBe('2');
    });
  });

  describe('getCreatedId', () => {
    it("should return the current 'createdId' storeState", () => {
      let result = unitsQuery.getCreatedId(storeState);
      expect(result).toBeUndefined();
      storeState = {
        units: {
          ...storeState.units,
          createdId: storeState.units.unitsList[1].id,
        },
      };
      result = unitsQuery.getCreatedId(storeState);
      expect(result).toBe('2');
    });
  });

  describe('getCreated', () => {
    it("should return the current 'created' storeState", () => {
      let result = unitsQuery.getCreated(storeState);
      expect(result).toBeUndefined();
      storeState = {
        units: {
          ...storeState.units,
          created: storeState.units.unitsList[0],
        },
      };
      result = unitsQuery.getCreated(storeState);
      expect(result.id).toBe('1');
    });
  });
});
