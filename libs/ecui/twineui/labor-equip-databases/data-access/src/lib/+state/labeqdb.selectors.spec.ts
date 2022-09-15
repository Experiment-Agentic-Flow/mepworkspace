import { LabEqDbsState } from './labeqdb.reducer';
import { LabEqDbsQuery } from './labeqdb.selectors';
import { LabEqDbDto, LabEqType } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';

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
        list: [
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
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true,
        created: undefined,
        createdId: undefined,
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
    const result = LabEqDbsQuery.getLoaded(storeState);

    expect(result).toBe(true);
  });

  it("getError() should return the current 'error' storeState", () => {
    const result = LabEqDbsQuery.getError(storeState);

    expect(result).toBe(ERROR_MSG);
  });

  it("getUpdatedError() should return the current 'updatederror' storeState", () => {
    let result = LabEqDbsQuery.getUpdatedError(storeState);
    expect(result).toBeUndefined();
    const LabEqDb = new LabEqDbDto();
    storeState = {
      labeqdb: {
        ...storeState.labeqdb,
        updatedError: { LabEqDb: LabEqDb, error: 'error' }
      }
    };

    result = LabEqDbsQuery.getUpdatedError(storeState);
    expect(result.error).toBe('error');
    expect(result.LabEqDb).toBe(LabEqDb);
  });

  it("getCreated() should return the current 'created' status", () => {
    let result = LabEqDbsQuery.getCreated(storeState);
    expect(result).toBeUndefined();
    storeState = {
      labeqdb: {
        ...storeState.labeqdb,
        created: storeState.labeqdb.list[0]
      }
    };
    result = LabEqDbsQuery.getCreated(storeState);
    expect(result.id).toBe('PRODUCT-AAA');
  });

  it('getDuplicateLabEqDbID() should return the current duplicate status', () => {
    let result = LabEqDbsQuery.getDuplicatedLabEqDbId(storeState);
    expect(result).toBeUndefined();
    storeState = {
      labeqdb: {
        ...storeState.labeqdb,
        duplicatedId: storeState.labeqdb.list[1].id
      }
    };
    result = LabEqDbsQuery.getDuplicatedLabEqDbId(storeState);
    expect(result).toBe('PRODUCT-BBB');
  });

  it("getCreatedId() should return the current 'createdId' storeState", () => {
    let result = LabEqDbsQuery.getCreatedId(storeState);
    expect(result).toBeUndefined();
    storeState = {
      labeqdb: {
        ...storeState.labeqdb,
        createdId: storeState.labeqdb.list[1].id
      }
    };
    result = LabEqDbsQuery.getCreatedId(storeState);
    expect(result).toBe('PRODUCT-BBB');
  });

  it("getDeletedLabEqDb() should return the current 'deletedLabEqDbId' storeState", () => {
    let result = LabEqDbsQuery.getDeletedLabEqDb(storeState);
    expect(result).toBeUndefined();
    storeState = {
      labeqdb: {
        ...storeState.labeqdb,
        deletedLabEqDbId: storeState.labeqdb.list[1].id
      }
    };
    result = LabEqDbsQuery.getDeletedLabEqDb(storeState);
    expect(result).toBe('PRODUCT-BBB');
  });

  it("getRestoredLabEqDb() should return the current 'RestoredLabEqDbId' storeState", () => {
    let result = LabEqDbsQuery.getRestoredLabEqDbId(storeState);
    expect(result).toBeUndefined();
    storeState = {
      labeqdb: {
        ...storeState.labeqdb,
        restoredLabEqDbId: storeState.labeqdb.list[1].id
      }
    };
    result = LabEqDbsQuery.getRestoredLabEqDbId(storeState);
    expect(result).toBe('PRODUCT-BBB');
  });
});
