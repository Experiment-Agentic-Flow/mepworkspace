import { LabEqDbsState } from './labeqdb.reducer';
import { LabEqDbsQuery } from './labeqdb.selectors';
import { LabEqDbDto, LabEqType } from '../models/dto/labeqdbdto';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
describe('LabEqDbs Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getLabEqDbsId = it => it['id'];
  const getTradesId = it => it['id'];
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
    const createLabEqTrade = (
      id: string, 
      databaseId: string,
      code: string = '',
      name: string = '',
      isDeleted: boolean = false,
      lastModified: Date = new Date()
      ): LabEqTradeDto => ({
      id,
      databaseId: databaseId,
      code,
      name,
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
        databaseError: ERROR_MSG,
        loadedLaborDatabases: true,
        createdDb: undefined,
        createdDbId: undefined,
        duplicatedId: undefined,
        deletedLabEqDbId: undefined,
        restoredLabEqId: undefined,
        updatedError: undefined,
        trades:[
          createLabEqTrade("TRADEID1","DBID"),
          createLabEqTrade("TRADEID2","DBID"),
          createLabEqTrade("TRADEID3","DBID"),
        ],
        errorOnTrades:ERROR_MSG,
        loadedTrades:true,
        createdTrade:undefined,
        createdTradeId:undefined,
        deletedTradeId:undefined,
        updatedTradeError:undefined,
        updatedTrade:undefined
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

  describe("Trades",()=>{
    it('getAllTrades() should return the list of trades', () => {
      const results = LabEqDbsQuery.getAllTrades(storeState);
      const tradeId = getTradesId(results[1]);
  
      expect(results.length).toBe(3);
      expect(tradeId).toBe('TRADEID2');
    });

    it("getTradesLoaded() should return the current ' trades loaded' status", () => {
      const result = LabEqDbsQuery.getTradesLoaded(storeState);
  
      expect(result).toBe(true);
    });

    it("getTradesError() should return the current 'error' storeState", () => {
      const result = LabEqDbsQuery.getTradesError(storeState);
  
      expect(result).toBe(ERROR_MSG);
    });
  
    it("getUpdateTradeError() should return the current 'updatederror' storeState", () => {
      let result = LabEqDbsQuery.getUpdateTradeError(storeState);
      expect(result).toBeUndefined();
      const LabEqTrade = new LabEqTradeDto();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedTradeError: { LabEqTrade: LabEqTrade, error: 'error' }
        }
      };
  
      result = LabEqDbsQuery.getUpdateTradeError(storeState);
      expect(result.error).toBe('error');
      expect(result.LabEqTrade).toBe(LabEqTrade);
    });
  
    it("getCreatedTrade() should return the current 'created' item", () => {
      let result = LabEqDbsQuery.getCreatedTrade(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdTrade: storeState.labeqdb.trades[0],
          createdTradeId: storeState.labeqdb.trades[0].id,
        }
      };
      result = LabEqDbsQuery.getCreatedTrade(storeState);
      expect(result.id).toBe('TRADEID1');    
    });
  
    it("getCreatedTradeId() should return the current 'created' TRADE id", () => {
      let result = LabEqDbsQuery.getCreatedTradeId(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdTrade: storeState.labeqdb.trades[0],
          createdTradeId: storeState.labeqdb.trades[0].id,
        }
      };
      result = LabEqDbsQuery.getCreatedTradeId(storeState);
      expect(result).toBe('TRADEID1');    
    });
    it("getUpdatedTrade() should return the current 'updated' item", () => {
      let result = LabEqDbsQuery.getUpdatedTrade(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedTrade: storeState.labeqdb.trades[0]
        }
      };
      result = LabEqDbsQuery.getUpdatedTrade(storeState);
      expect(result.id).toBe('TRADEID1');    
    });
    it("getDeletedTrade() should return the current 'deleted' item", () => {
      let result = LabEqDbsQuery.getDeletedTrade(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          deletedTradeId: storeState.labeqdb.trades[0].id
        }
      };
      result = LabEqDbsQuery.getDeletedTrade(storeState);
      expect(result).toBe('TRADEID1');    
    });
  })
});
