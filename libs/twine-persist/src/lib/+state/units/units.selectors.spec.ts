import { unitsQuery } from './units.selectors';
import { UnitDto } from '../../units/models/dto/unit-dto';

describe('Units Selectors', () => {
  const ERROR_MSG = { id: '', message: 'No Error Available', type: '' };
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
        unitsList: [
          createUnits('1', 'PRODUCT-AAA', 'PRODUCT-A', '', '1', '1', false, '', '1', false, false),
          createUnits('PRODUCT-BBB', 'PRODUCT-BBB', 'PRODUCT-B', '', '1', '1', false, '', '1', false, false),
          createUnits('PRODUCT-CCC', 'PRODUCT-CCC', 'PRODUCT-C', '', '1', '1', false, '', '1', false, false)
        ],
        unitOfMeasureAndMetadataError: ERROR_MSG,
        unitsLoaded: true,
        deletedUnitId: undefined,
        restoredUnitId: undefined,
        created: undefined,
        createdId: undefined,
      }
    };
  });

  it("getDeletedUnit() should return the current 'deletedUnitId' storeState", () => {
    let result = unitsQuery.getDeletedUnit(storeState);
    expect(result).toBeUndefined();
    storeState = {
      units: {
        ...storeState.units,
        deletedUnitId: '2'
      }
    };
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
    };
    result = unitsQuery.getRestoredUnit(storeState);
    expect(result).toBe('2');
  });

  it("getCreatedId() should return the current 'createdId' storeState", () => {
    let result = unitsQuery.getCreatedId(storeState);
    expect(result).toBeUndefined();
    storeState = {
      units: {
        ...storeState.units,
        createdId: storeState.units.unitsList[1].id
      }
    };
    result = unitsQuery.getCreatedId(storeState);
    expect(result).toBe('PRODUCT-BBB');
  });

  it("getCreated() should return the current 'created' storeState", () => {
    let result = unitsQuery.getCreated(storeState);
    expect(result).toBeUndefined();
    storeState = {
      units: {
        ...storeState.units,
        created: storeState.units.unitsList[0]
      }
    };
    result = unitsQuery.getCreated(storeState);
    expect(result.id).toBe('1');
  });
});
