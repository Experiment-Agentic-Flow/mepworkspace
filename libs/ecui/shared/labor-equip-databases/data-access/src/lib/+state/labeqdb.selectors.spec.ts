import { LabEqDbsState } from './labeqdb.reducer';
import { LabEqDbsQuery } from './labeqdb.selectors';
import { LabEqDbDto, LabEqType } from '../models/dto/labeqdbdto';

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
describe('LabEqDbs Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getLabEqDbsId = it => it['id'];
  const UPDATEDERROR_MSG = 'No Updated Error';

  let storeState;

  beforeEach(() => {
    const createLabEqDb = (
      id: string,
      name: string = '',
      type: LabEqType = LabEqType.Labor,
      isDeleted: boolean = false,
      lastModified: Date = new Date()
    ): LabEqDbDto => ({
      id,
      name,
      type,
      isDeleted,
      lastModified
    });

    storeState = {
      labeqdb: {
        laborDatabases: [
          createLabEqDb(
            'PRODUCT-AAA',
            'PRODUCT-AAA1'
          ),
          createLabEqDb(
            'PRODUCT-BBB',
            'PRODUCT-BBB1'
          ),
          createLabEqDb(
            'PRODUCT-CCC',
            'PRODUCT-CCC1'
          )
        ],
        selectedDbId: 'PRODUCT-BBB',        
        errorOnLaborDatabases: ERROR_MSG,
        loadedLaborDatabases: true,
        createdDb: undefined,
        createdDbId: undefined,
        duplicatedId: undefined,
        deletedLabEqDbId: undefined,
        restoredLabEqId: undefined,
        updatedError: undefined
      }
    };    
  });

  it('getAllLabEqDbs() should return the list of LabEqDbs', () => {
    const results = LabEqDbsQuery.getAllLabEqDbs(storeState);
    const selId = getLabEqDbsId(results[1]);

    expect(results.length).toBe(3);
    expect(selId).toBe('PRODUCT-BBB');
  });

  it("getLoaded() should return the current 'loaded' status", () => {
    const result = LabEqDbsQuery.getLaborDatabasesLoaded(storeState);

    expect(result).toBe(true);
  });

  it("getError() should return the current 'error' storeState", () => {
    const result = LabEqDbsQuery.getLaborDatabasesError(storeState);

    expect(result).toBe(ERROR_MSG);
  });

  it("getUpdatedError() should return the current 'updatederror' storeState", () => {
    let result = LabEqDbsQuery.getUpdateDbError(storeState);
    expect(result).toBeUndefined();
    const LabEqDb = new LabEqDbDto();
    storeState = {
      labeqdb: {
        ...storeState.labeqdb,
        updatedError: { LabEqDb: LabEqDb, error: 'error' }
      }
    };

    result = LabEqDbsQuery.getUpdateDbError(storeState);
    expect(result.error).toBe('error');
    expect(result.LabEqDb).toBe(LabEqDb);
  });

  it("getCreated() should return the current 'created' item", () => {
    let result = LabEqDbsQuery.getCreatedDb(storeState);
    expect(result).toBeUndefined();
    storeState = {
      labeqdb: {
        ...storeState.labeqdb,
        createdDb: storeState.labeqdb.laborDatabases[0],
        createdDbId: storeState.labeqdb.laborDatabases[0].id,
      }
    };
    result = LabEqDbsQuery.getCreatedDb(storeState);
    expect(result.id).toBe('PRODUCT-AAA');    
  });

  it("getCreatedDbId() should return the current 'created' item id", () => {
    let result = LabEqDbsQuery.getCreatedDbId(storeState);
    expect(result).toBeUndefined();
    storeState = {
      labeqdb: {
        ...storeState.labeqdb,
        createdDb: storeState.labeqdb.laborDatabases[0],
        createdDbId: storeState.labeqdb.laborDatabases[0].id,
      }
    };
    result = LabEqDbsQuery.getCreatedDbId(storeState);
    expect(result).toBe('PRODUCT-AAA');    
  });

});
