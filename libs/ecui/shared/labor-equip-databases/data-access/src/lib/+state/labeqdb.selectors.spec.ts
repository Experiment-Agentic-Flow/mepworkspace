import { LabEqDbsState } from './labeqdb.reducer';
import { LabEqDbsQuery } from './labeqdb.selectors';
import { LabEqDbDto, LabEqType } from '../models/dto/labeqdbdto';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';
import { CrewMember, LabEqCrewDto } from '../models/dto/labeqcrewdto';
import { LabEqBlendedRateTableDto, RateTableBlend } from '../models/dto/labeqblendedratetabledto';
import { BaseRateColumn, LabEqRateTableDto, UserRateColumn } from '../models/dto/labeqratetabledto';
import { LabEqRateTableMemberDto, MemberBaseRate, MemberUserRate } from '../models/dto/labeqratetablememberdto';

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
describe('LabEqDbs Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getLabEqDbsId = it => it['id'];
  const getTradesId = it => it['id'];
  const getCrewsId = it => it['id'];
  const getBlendedRateTableId = it => it['id'];
  const getRatetableId = it => it['id'];
  const getRatetableMemberId = it => it['id'];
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
    const createLabeqCrew = (
      id: string,
      databaseId: string,
      code: string = '',
      name: string = '',
      crewMembers: CrewMember[] = [],
      isDeleted: boolean = false,
      lastModified: Date = new Date()
      ): LabEqCrewDto => ({
        id,
        databaseId,
        code,
        name,
        crewMembers,
        isDeleted,
        lastModified
    });
    const createBlendedRateTable = (
      id: string,
      databaseId: string,
      code: string = '',
      name: string = '',
      rateTableBlends: RateTableBlend[] = [],
      isDeleted: boolean = false,
      lastModified: Date = new Date()
      ): LabEqBlendedRateTableDto => ({
        id,
        databaseId,
        code,
        name,
        rateTableBlends,
        isDeleted,
        lastModified
    });
    const labeqRatetable = (
      id: string,
      databaseId: string,
      code: string = '',
      name: string = '',
      baseRateColumns: BaseRateColumn[] = [],
      userRateColumns: UserRateColumn[] = [],
      isDeleted: boolean = false,
      lastModified: Date = new Date()
      ): LabEqRateTableDto => ({
        id,
        databaseId,
        code,
        name,
        baseRateColumns,
        userRateColumns,
        isDeleted,
        lastModified
    });
    const labeqRatetableMember = (
      id: string,
      databaseId: string,
      rateTableId: string = '',
      tradeId: string = '',
      hidden: boolean = false,
      baseRates: MemberBaseRate[] = [],
      userRates: MemberUserRate[] = [],
      isDeleted: boolean = false,
      lastModified: Date = new Date()
      ): LabEqRateTableMemberDto => ({
        id,
        databaseId,
        rateTableId,
        tradeId,
        hidden,
        baseRates,
        userRates,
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
        updatedTrade:undefined,
        crewList: [
          createLabeqCrew("CREWID1","DBID"),
          createLabeqCrew("CREWID2","DBID"),
          createLabeqCrew("CREWID3","DBID"),
        ],
        crewLoaded: true,
        errorOnCrewLoad: ERROR_MSG,
        createdCrew: undefined,
        createdCrewId: undefined,
        updatedCrew: undefined,
        updatedCrewError: undefined,
        deletedCrewId: undefined,
        blendedRateTable:[
          createBlendedRateTable("BlendedRateTableId 1","DBID"),
          createBlendedRateTable("BlendedRateTableId 2","DBID"),
          createBlendedRateTable("BlendedRateTableId 3","DBID")
        ],
        blendedRateTableLoaded:true,
        createdBlendedRateTable:undefined,
        createdBlendedRateTableId:undefined,
        errorOnBlendedRateTable: ERROR_MSG,
        updatedBlendedRateTable: undefined,
        updatedBlendedRateTableError: undefined,
        deletedBlendedRateTableId: undefined,
        ratetablesList: [
          labeqRatetable("RATETABLEID1","DBID"),
          labeqRatetable("RATETABLEID2","DBID"),
          labeqRatetable("RATETABLEID3","DBID"),
        ],
        ratetablesLoaded: true,
        errorOnRatetableLoad: ERROR_MSG,
        createdRatetable: undefined,
        createdRatetableId: undefined,
        updatedRatetable: undefined,
        updatedratetableError: undefined,
        deletedRatetableId: undefined,
        ratetableMembersList: [
          labeqRatetableMember("RATETABLEMEMBERID1","DBID"),
          labeqRatetableMember("RATETABLEMEMBERID2","DBID"),
          labeqRatetableMember("RATETABLEMEMBERID3","DBID"),
        ],
        ratetableMembersLoaded: true,
        errorOnRatetableMembersLoad: ERROR_MSG,
        createdRatetableMember: undefined,
        createdRatetableMemberId: undefined,
        updatedRatetableMember: undefined,
        updatedRatetableMemberError: undefined,
        deletedRatetableMemberId: undefined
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

  describe("Crews", () => {
    it('getAllCrews should return the list of crews', () => {
      const results = LabEqDbsQuery.getAllCrews(storeState);
      const tradeId = getCrewsId(results[1]);

      expect(results.length).toBe(3);
      expect(tradeId).toBe('CREWID2');
    });

    it("getCrewsLoaded() should return the current ' LabEqCrew Loaded' status", () => {
      const result = LabEqDbsQuery.getCrewLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getCrewsError() should return the current 'LabEqCrew Load Error' storeState", () => {
      const result = LabEqDbsQuery.getCrewError(storeState);

      expect(result).toBe(ERROR_MSG);
    });

    it("getUpdateCrewError() should return the current 'updatederror' storeState", () => {
      let result = LabEqDbsQuery.getUpdatedCrewError(storeState);
      expect(result).toBeUndefined();
      const LabEqCrew = new LabEqCrewDto();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedCrewError: { LabEqCrew: LabEqCrew, error: 'error' }
        }
      };

      result = LabEqDbsQuery.getUpdatedCrewError(storeState);
      expect(result.error).toBe('error');
      expect(result.LabEqCrew).toBe(LabEqCrew);
    });

    it("getCreatedCrew() should return the current 'created' item", () => {
      let result = LabEqDbsQuery.getCreatedCrew(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdCrew: storeState.labeqdb.crewList[0],
          createdCrewId: storeState.labeqdb.crewList[0].id,
        }
      };
      result = LabEqDbsQuery.getCreatedCrew(storeState);
      expect(result.id).toBe('CREWID1');
    });

    it("getCreatedCrewId() should return the current 'created' CREW id", () => {
      let result = LabEqDbsQuery.getCrewCreatedId(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdCrew: storeState.labeqdb.crewList[0],
          createdCrewId: storeState.labeqdb.crewList[0].id,
        }
      };
      result = LabEqDbsQuery.getCrewCreatedId(storeState);
      expect(result).toBe('CREWID1');
    });
    it("getUpdatedCrew() should return the current 'updated' item", () => {
      let result = LabEqDbsQuery.getUpdatedCrew(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedCrew: storeState.labeqdb.crewList[0]
        }
      };
      result = LabEqDbsQuery.getUpdatedCrew(storeState);
      expect(result.id).toBe('CREWID1');
    });
    it("getDeletedCrew() should return the current 'deleted' item", () => {
      let result = LabEqDbsQuery.getDeletedCrew(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          deletedCrewId: storeState.labeqdb.crewList[0].id
        }
      };
      result = LabEqDbsQuery.getDeletedCrew(storeState);
      expect(result).toBe('CREWID1');
    });
  })

  //BlendedRateTable
  describe("BlendedRateTable", () => {
    it('getBlendedRateTable should return the list of BlendedRateTable', () => {
      const results = LabEqDbsQuery.getBlendedRateTable(storeState);
      const blendedRateTableId = getBlendedRateTableId(results[1]);

      expect(results.length).toBe(3);
      expect(blendedRateTableId).toBe('BlendedRateTableId 2');
    });

    it("getBlendedRateTableLoaded() should return the current 'BlendedRateTable Loaded' status", () => {
      const result = LabEqDbsQuery.getBlendedRateTableLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getBlendedRateTableError() should return the current 'BlendedRateTable Load Error' storeState", () => {
      const result = LabEqDbsQuery.getBlendedRateTableError(storeState);

      expect(result).toBe(ERROR_MSG);
    });

    it("getUpdateBlendedRateTableError() should return the current 'updatederror' storeState", () => {
      let result = LabEqDbsQuery.getUpdatedBlendedRateTableError(storeState);
      expect(result).toBeUndefined();
      const blendedRateTable = new LabEqBlendedRateTableDto();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedBlendedRateTableError: { LabEqBlendedRateTable: blendedRateTable, error: 'error' }
        }
      };

      result = LabEqDbsQuery.getUpdatedBlendedRateTableError(storeState);
      expect(result.error).toBe('error');
      expect(result.LabEqBlendedRateTable).toBe(blendedRateTable);
    });

    it("getCreatedBlendedRateTable() should return the current 'created' item", () => {
      let result = LabEqDbsQuery.getCreatedBlendedRateTable(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdBlendedRateTable: storeState.labeqdb.blendedRateTable[0],
          createdBlendedRateTableId: storeState.labeqdb.blendedRateTable[0].id,
        }
      };
      result = LabEqDbsQuery.getCreatedBlendedRateTable(storeState);
      expect(result.id).toBe('BlendedRateTableId 1');
    });

    it("getCreatedBlendedRateTableId() should return the current 'created' BlendedRateTable id", () => {
      let result = LabEqDbsQuery.getBlendedRateTableCreatedId(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdBlendedRateTable: storeState.labeqdb.blendedRateTable[0],
          createdBlendedRateTableId: storeState.labeqdb.blendedRateTable[0].id,
        }
      };
      result = LabEqDbsQuery.getBlendedRateTableCreatedId(storeState);
      expect(result).toBe('BlendedRateTableId 1');
    });

    it("getBlendedRateTableCrew() should return the current 'updated' item", () => {
      let result = LabEqDbsQuery.getUpdatedBlendedRateTable(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedBlendedRateTable: storeState.labeqdb.blendedRateTable[0]
        }
      };
      result = LabEqDbsQuery.getUpdatedBlendedRateTable(storeState);
      expect(result.id).toBe('BlendedRateTableId 1');
    });

    it("getDeletedBlendedRateTable() should return the current 'deleted' item", () => {
      let result = LabEqDbsQuery.getDeletedBlendedRateTable(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          deletedBlendedRateTableId: storeState.labeqdb.blendedRateTable[0].id
        }
      };
      result = LabEqDbsQuery.getDeletedBlendedRateTable(storeState);
      expect(result).toBe('BlendedRateTableId 1');
    });
  })

  //Ratetables
  describe("Ratetables", () => {
    it('getAllRatetables should return the list of ratetables', () => {
      const results = LabEqDbsQuery.getAllRatetables(storeState);
      const ratetableId = getRatetableId(results[1]);

      expect(results.length).toBe(3);
      expect(ratetableId).toBe('RATETABLEID2');
    });

    it("getRatetablesLoaded() should return the current ' LabEqDbs Loaded' status", () => {
      const result = LabEqDbsQuery.getRatetablesLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getRatetableError() should return the current 'LabEqDbs Load Error' storeState", () => {
      const result = LabEqDbsQuery.getRatetableError(storeState);

      expect(result).toBe(ERROR_MSG);
    });

    it("getUpdatedRatetableError() should return the current 'updatederror' storeState", () => {
      let result = LabEqDbsQuery.getUpdatedRatetableError(storeState);
      expect(result).toBeUndefined();
      const LabEqRateTable = new LabEqRateTableDto();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedRatetableError: { LabEqRatetable: LabEqRateTable, error: 'error' }
        }
      };

      result = LabEqDbsQuery.getUpdatedRatetableError(storeState);
      expect(result.error).toBe('error');
      expect(result.LabEqRatetable).toEqual(LabEqRateTable);
    });

    it("getCreatedRatetable() should return the current 'created' item", () => {
      let result = LabEqDbsQuery.getCreatedRatetable(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdRatetable: storeState.labeqdb.ratetablesList[0],
          createdRatetableId: storeState.labeqdb.ratetablesList[0].id,
        }
      };
      result = LabEqDbsQuery.getCreatedRatetable(storeState);
      expect(result.id).toBe('RATETABLEID1');
    });

    it("getCreatedRatetableId() should return the current 'created' Ratetable id", () => {
      let result = LabEqDbsQuery.getRatetableCreatedId(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdRatetable: storeState.labeqdb.ratetablesList[0],
          createdRatetableId: storeState.labeqdb.ratetablesList[0].id,
        }
      };
      result = LabEqDbsQuery.getRatetableCreatedId(storeState);
      expect(result).toBe('RATETABLEID1');
    });
    it("getUpdatedRatetable() should return the current 'updated' item", () => {
      let result = LabEqDbsQuery.getUpdatedRatetable(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedRatetable: storeState.labeqdb.ratetablesList[0]
        }
      };
      result = LabEqDbsQuery.getUpdatedRatetable(storeState);
      expect(result.id).toBe('RATETABLEID1');
    });
    it("getDeletedRatetable() should return the current 'deleted' item", () => {
      let result = LabEqDbsQuery.getDeletedRatetable(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          deletedRatetableId: storeState.labeqdb.ratetablesList[0].id
        }
      };
      result = LabEqDbsQuery.getDeletedRatetable(storeState);
      expect(result).toBe('RATETABLEID1');
    });
  })

  //RatetableMembers
  describe("RatetableMembers", () => {
    it('getAllRatetableMembers should return the list of ratetablemembers', () => {
      const results = LabEqDbsQuery.getAllRatetableMembers(storeState);
      const ratetableMemberId = getRatetableMemberId(results[1]);

      expect(results.length).toBe(3);
      expect(ratetableMemberId).toBe('RATETABLEMEMBERID2');
    });

    it("getRatetableMembersLoaded() should return the current ' ratetablemembers Loaded' status", () => {
      const result = LabEqDbsQuery.getRatetableMembersLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getRatetableMemberError() should return the current 'ratetablemembers Load Error' storeState", () => {
      const result = LabEqDbsQuery.getRatetableMembersError(storeState);

      expect(result).toBe(ERROR_MSG);
    });

    it("getUpdatedRatetableMemberError() should return the current 'updatederror' storeState", () => {
      let result = LabEqDbsQuery.getUpdatedRatetableMemberError(storeState);
      expect(result).toBeUndefined();
      const LabEqRateTable = new LabEqRateTableMemberDto();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedRatetableMemberError: { LabEqRatetableMember: LabEqRateTable, error: 'error' }
        }
      };

      result = LabEqDbsQuery.getUpdatedRatetableMemberError(storeState);
      expect(result.error).toBe('error');
      expect(result.LabEqRatetableMember).toEqual(LabEqRateTable);
    });

    xit("getUpdatedRatetableMemberError() should return the current 'updatederror' storeState", () => {
      let result = LabEqDbsQuery.getUpdatedRatetableMemberError(storeState);
      expect(result).toBeUndefined();
      const LabEqRateTable = new LabEqRateTableMemberDto();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedRatetableMembersError: { LabEqRateTable: LabEqRateTable, error: 'error' }
        }
      };

      result = LabEqDbsQuery.getUpdatedRatetableMemberError(storeState);
      expect(result.error).toBe('error');
      expect(result.LabEqRatetableMember).toBe(LabEqRateTable);
    });

    it("getCreatedRatetableMember() should return the current 'created' item", () => {
      let result = LabEqDbsQuery.getCreatedRatetableMember(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdRatetableMember: storeState.labeqdb.ratetableMembersList[0],
          createdRatetableMemberId: storeState.labeqdb.ratetableMembersList[0].id,
        }
      };
      result = LabEqDbsQuery.getCreatedRatetableMember(storeState);
      expect(result.id).toBe('RATETABLEMEMBERID1');
    });

    it("getRatetableMemberCreatedId() should return the current 'created' RatetableMember id", () => {
      let result = LabEqDbsQuery.getRatetableMemberCreatedId(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdRatetableMember: storeState.labeqdb.ratetableMembersList[0],
          createdRatetableMemberId: storeState.labeqdb.ratetableMembersList[0].id,
        }
      };
      result = LabEqDbsQuery.getRatetableMemberCreatedId(storeState);
      expect(result).toBe('RATETABLEMEMBERID1');
    });
    it("getUpdatedRatetableMember() should return the current 'updated' item", () => {
      let result = LabEqDbsQuery.getUpdatedRatetableMember(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedRatetableMember: storeState.labeqdb.ratetableMembersList[0]
        }
      };
      result = LabEqDbsQuery.getUpdatedRatetableMember(storeState);
      expect(result.id).toBe('RATETABLEMEMBERID1');
    });
    it("getDeletedRatetableMember() should return the current 'deleted' item", () => {
      let result = LabEqDbsQuery.getDeletedRatetableMember(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          deletedRatetableMemberId: storeState.labeqdb.ratetableMembersList[0].id
        }
      };
      result = LabEqDbsQuery.getDeletedRatetableMember(storeState);
      expect(result).toBe('RATETABLEMEMBERID1');
    });
  })
});
