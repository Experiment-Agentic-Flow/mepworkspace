import { unitsQuery } from './units.selectors';
import { UnitDto } from '../../units/models/dto/unit-dto';
import { UnitSystemDto } from '../../units/models/dto/unitsystem';
import { UnitTypeDto } from '../../units/models/dto/unittype';

describe('Units Selectors', () => {
  const ERROR_MSG = { id: '', message: 'No Error Available', type: '' };
  const getUnitsId = it => it['id'];
  const getUnitSystemsId = it => it['id'];
  const getUnitTypesId = it => it['id'];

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

    const createUnitSystems = (id: string, name = '', localizedSystemName = ''): UnitSystemDto => ({
      id,
      systemName: name || `name-${id}`,
      localizedSystemName
    });

    const createUnitTypes = (id: string, name = '', localizedTypeName = '', iconName: string = ''): UnitTypeDto => ({
      id,
      typeName: name || `name-${id}`,
      localizedTypeName,
      iconName
    });

    storeState = {
      units: {
        unitsList: [
          createUnits('1', 'PRODUCT-AAA', 'PRODUCT-A', '', '1', '1', false, '', '1', false, false),
          createUnits('PRODUCT-BBB', 'PRODUCT-BBB', 'PRODUCT-B', '', '1', '1', false, '', '1', false, false),
          createUnits('PRODUCT-CCC', 'PRODUCT-CCC', 'PRODUCT-C', '', '1', '1', false, '', '1', false, false)
        ],
        unitsError: ERROR_MSG,
        unitsLoaded: true,
        deletedUnitId: undefined,
        restoredUnitId: undefined,
        created: undefined,
        createdId: undefined,
        unitSystemsList: [
          createUnitSystems('PRODUCT-AAA'),
          createUnitSystems('PRODUCT-BBB'),
          createUnitSystems('PRODUCT-CCC')
        ],
        unitSystemsLoaded: true,
        unitSystemsError: ERROR_MSG,
        unitTypesList: [createUnitTypes('PRODUCT-AAA'), createUnitTypes('PRODUCT-BBB'), createUnitTypes('PRODUCT-CCC')],
        unitTypesLoaded: true,
        unitTypesError: ERROR_MSG
      }
    };
  });

  // it('getAllUnits() should return the list of Units', () => {
  //   let results = unitsQuery.getAllUnits(storeState);
  //   const selId = getUnitsId(results[1]);

  //   expect(results.length).toBe(3);
  //   expect(selId).toBe('PRODUCT-BBB');

  //   storeState = {
  //     units: {
  //       ...storeState.units,
  //       unitsLoaded: false
  //     }
  //   };
  //   results = unitsQuery.getAllUnits(storeState);

  //   expect(results.length).toBe(0);
  // });

  // it("getLoaded() should return the current 'loaded' status", () => {
  //   const result = unitsQuery.getUnitsLoaded(storeState);

  //   expect(result).toBe(true);
  // });

  // it("getUnitsError() should return the current 'error' storeState", () => {
  //   const result = unitsQuery.getUnitsError(storeState);

  //   expect(result).toBe(ERROR_MSG);
  // });

  //  it('getAllUnitOfMeasureAndMetadata() should return the list of Units', () => {
  //   let results = unitsQuery.getAllUnitOfMeasureAndMetadata(storeState);
  //   const selId = getUnitsId(results[1]);

  //   expect(results.uom.length).toBe(3);
  //   expect(selId).toBe('PRODUCT-BBB');

  //   storeState = {
  //     units: {
  //       ...storeState.units,
  //       unitsLoaded: false
  //     }
  //   };
  //   results = unitsQuery.getAllUnitOfMeasureAndMetadata(storeState);

  //   expect(results.uom.length).toBe(0);
  // });

  // it("getUnitOfMeasureAndMetadataError() should return the current 'error' storeState", () => {
  //   const result = unitsQuery.getUnitOfMeasureAndMetadataError(storeState);

  //   expect(result).toBe(ERROR_MSG);
  // });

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

  it('getAllUnitSystems() should return the list of UnitSystems', () => {
    let results = unitsQuery.getAllUnitSystems(storeState);
    const selId = getUnitSystemsId(results[1]);

    expect(results.length).toBe(3);
    expect(selId).toBe('PRODUCT-BBB');

    storeState = {
      units: {
        ...storeState.units,
        unitSystemsLoaded: false
      }
    };
    results = unitsQuery.getAllUnitSystems(storeState);

    expect(results.length).toBe(0);
  });

  it("getUnitSystemsLoaded() should return the current 'loaded' status", () => {
    const result = unitsQuery.getUnitSystemsLoaded(storeState);

    expect(result).toBe(true);
  });

  it("getUnitSystemsError() should return the current 'error' storeState", () => {
    const result = unitsQuery.getUnitSystemsError(storeState);

    expect(result).toBe(ERROR_MSG);
  });

  it('getAllUnitTypes() should return the list of Unittypes', () => {
    let results = unitsQuery.getAllUnitTypes(storeState);
    const selId = getUnitTypesId(results[1]);

    expect(results.length).toBe(3);
    expect(selId).toBe('PRODUCT-BBB');

    storeState = {
      units: {
        ...storeState.units,
        unitTypesLoaded: false
      }
    };
    results = unitsQuery.getAllUnitTypes(storeState);

    expect(results.length).toBe(0);
  });

  it("getUnitTypesLoaded() should return the current 'loaded' status", () => {
    const result = unitsQuery.getUnitTypesLoaded(storeState);

    expect(result).toBe(true);
  });

  it("getUnitTypesError() should return the current 'error' storeState", () => {
    const result = unitsQuery.getUnitTypesError(storeState);

    expect(result).toBe(ERROR_MSG);
  });
});
