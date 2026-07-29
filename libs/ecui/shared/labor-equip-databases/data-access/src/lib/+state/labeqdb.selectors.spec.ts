import { LabEqDbsState } from './lab-eq-dbs-state.interface';
import { LabEqDbsQuery } from './labeqdb.selectors';
import { LabEqDbDto, LabEqType } from '../models/dto/lab-eq-db-dto';
import { LabEqTradeDto } from '../models/dto/lab-eq-trade-dto';
import { CrewMember, LabEqCrewDto } from '../models/dto/labeqcrewdto';
import { LabEqBlendedRateTableDto } from '../models/dto/lab-eq-blended-rate-table-dto';
import { RateTableBlend } from '../models/dto/rate-table-blend';
import { BaseRateColumn } from '../models/dto/base-rate-column';
import { LabEqRateTableDto } from '../models/dto/lab-eq-rate-table-dto';
import { UserRateColumn } from '../models/dto/user-rate-column';
import { LabEqRateTableMemberDto } from '../models/dto/lab-eq-rate-table-member-dto';
import { MemberBaseRate } from '../models/dto/member-base-rate';
import { MemberUserRate } from '../models/dto/member-user-rate';

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
describe('LabEqDbsQuery', () => {
  const ERROR_MSG = 'No Error Available';
  const getLabEqDbsId = (it) => it['id'];
  const getTradesId = (it) => it['id'];
  const getCrewsId = (it) => it['id'];
  const getBlendedRateTableId = (it) => it['id'];
  const getRateTableId = (it) => it['id'];
  const getRateTableMemberId = (it) => it['id'];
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
      lastModified,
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
      lastModified,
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
      lastModified,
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
      name,
      rateTableBlends,
      isDeleted,
      lastModified,
    });
    const labeqRateTable = (
      id: string,
      databaseId: string,
      name: string = '',
      currency = '',
      multiplier = 1,
      notes = '',
      baseRateColumns: BaseRateColumn[] = [],
      userRateColumns: UserRateColumn[] = [],
      isDeleted: boolean = false,
      lastModified: Date = new Date()
    ): LabEqRateTableDto => ({
      id,
      databaseId,
      name,
      currency,
      multiplier,
      notes,
      baseRateColumns,
      userRateColumns,
      isDeleted,
      lastModified,
    });
    const labeqRateTableMember = (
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
      memberBaseRates: baseRates,
      memberUserRates: userRates,
      isDeleted,
      lastModified,
    });

    storeState = {
      labeqdb: {
        laborDatabases: [
          createLabEqDb('PRODUCT-AAA', 'PRODUCT-AAA1'),
          createLabEqDb('PRODUCT-BBB', 'PRODUCT-BBB1'),
          createLabEqDb('PRODUCT-CCC', 'PRODUCT-CCC1'),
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
        trades: [
          createLabEqTrade('TRADEID1', 'DBID'),
          createLabEqTrade('TRADEID2', 'DBID'),
          createLabEqTrade('TRADEID3', 'DBID'),
        ],
        errorOnTrades: ERROR_MSG,
        loadedTrades: true,
        createdTrade: undefined,
        createdTradeId: undefined,
        deletedTradeId: undefined,
        updatedTradeError: undefined,
        updatedTrade: undefined,
        crewList: [
          createLabeqCrew('CREWID1', 'DBID'),
          createLabeqCrew('CREWID2', 'DBID'),
          createLabeqCrew('CREWID3', 'DBID'),
        ],
        crewLoaded: true,
        errorOnCrewLoad: ERROR_MSG,
        createdCrew: undefined,
        createdCrewId: undefined,
        updatedCrew: undefined,
        updatedCrewError: undefined,
        deletedCrewId: undefined,
        blendedRateTable: [
          createBlendedRateTable('BlendedRateTableId 1', 'DBID'),
          createBlendedRateTable('BlendedRateTableId 2', 'DBID'),
          createBlendedRateTable('BlendedRateTableId 3', 'DBID'),
        ],
        blendedRateTablesLoaded: true,
        createdBlendedRateTable: undefined,
        createdBlendedRateTableId: undefined,
        errorOnBlendedRateTable: ERROR_MSG,
        updatedBlendedRateTable: undefined,
        updatedBlendedRateTableError: undefined,
        deletedBlendedRateTableId: undefined,
        rateTablesList: [
          labeqRateTable('RATETABLEID1', 'DBID'),
          labeqRateTable('RATETABLEID2', 'DBID'),
          labeqRateTable('RATETABLEID3', 'DBID'),
        ],
        rateTablesLoaded: true,
        errorOnRateTableLoad: ERROR_MSG,
        createdRateTable: undefined,
        createdRateTableId: undefined,
        updatedRateTable: undefined,
        updatedrateTableError: undefined,
        deletedRateTableId: undefined,
        rateTableMembersList: [
          labeqRateTableMember('RATETABLEMEMBERID1', 'DBID'),
          labeqRateTableMember('RATETABLEMEMBERID2', 'DBID'),
          labeqRateTableMember('RATETABLEMEMBERID3', 'DBID'),
        ],
        rateTableMembersLoaded: true,
        errorOnRateTableMembersLoad: ERROR_MSG,
        createdRateTableMember: undefined,
        createdRateTableMemberId: undefined,
        updatedRateTableMember: undefined,
        updatedRateTableMemberError: undefined,
        deletedRateTableMemberId: undefined,
      },
    };
  });

  describe('getAllLabEqDbs', () => {
    it('getAllLabEqDbs() should return the list of LabEqDbs', () => {
      const results = LabEqDbsQuery.getAllLabEqDbs(storeState);
      const selId = getLabEqDbsId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });
  });

  describe('getLaborDatabasesLoaded', () => {
    it("getLoaded() should return the current 'loaded' status", () => {
      const result = LabEqDbsQuery.getLaborDatabasesLoaded(storeState);

      expect(result).toBe(true);
    });
  });

  describe('getLaborDatabasesError', () => {
    it("getError() should return the current 'error' storeState", () => {
      const result = LabEqDbsQuery.getLaborDatabasesError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });

  describe('getUpdateDbError', () => {
    it("getUpdatedError() should return the current 'updatederror' storeState", () => {
      let result = LabEqDbsQuery.getUpdateDbError(storeState);
      expect(result).toBeUndefined();
      const LabEqDb = new LabEqDbDto();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedError: { LabEqDb: LabEqDb, error: 'error' },
        },
      };

      result = LabEqDbsQuery.getUpdateDbError(storeState);
      expect(result.error).toBe('error');
      expect(result.LabEqDb).toBe(LabEqDb);
    });
  });

  describe('getCreatedDb', () => {
    it("getCreated() should return the current 'created' item", () => {
      let result = LabEqDbsQuery.getCreatedDb(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdDb: storeState.labeqdb.laborDatabases[0],
          createdDbId: storeState.labeqdb.laborDatabases[0].id,
        },
      };
      result = LabEqDbsQuery.getCreatedDb(storeState);
      expect(result.id).toBe('PRODUCT-AAA');
    });
  });

  describe('getCreatedDbId', () => {
    it("getCreatedDbId() should return the current 'created' item id", () => {
      let result = LabEqDbsQuery.getCreatedDbId(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdDb: storeState.labeqdb.laborDatabases[0],
          createdDbId: storeState.labeqdb.laborDatabases[0].id,
        },
      };
      result = LabEqDbsQuery.getCreatedDbId(storeState);
      expect(result).toBe('PRODUCT-AAA');
    });
  });

  describe('getAllTrades', () => {
    it('getAllTrades() should return the list of trades', () => {
      const results = LabEqDbsQuery.getAllTrades(storeState);
      const tradeId = getTradesId(results[1]);

      expect(results.length).toBe(3);
      expect(tradeId).toBe('TRADEID2');
    });
  });

  describe('getTradesLoaded', () => {
    it("getTradesLoaded() should return the current ' trades loaded' status", () => {
      const result = LabEqDbsQuery.getTradesLoaded(storeState);

      expect(result).toBe(true);
    });
  });

  describe('getTradesError', () => {
    it("getTradesError() should return the current 'error' storeState", () => {
      const result = LabEqDbsQuery.getTradesError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });

  describe('getUpdateTradeError', () => {
    it("getUpdateTradeError() should return the current 'updatederror' storeState", () => {
      let result = LabEqDbsQuery.getUpdateTradeError(storeState);
      expect(result).toBeUndefined();
      const LabEqTrade = new LabEqTradeDto();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedTradeError: { LabEqTrade: LabEqTrade, error: 'error' },
        },
      };

      result = LabEqDbsQuery.getUpdateTradeError(storeState);
      expect(result.error).toBe('error');
      expect(result.LabEqTrade).toBe(LabEqTrade);
    });
  });

  describe('getCreatedTrade', () => {
    it("getCreatedTrade() should return the current 'created' item", () => {
      let result = LabEqDbsQuery.getCreatedTrade(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdTrade: storeState.labeqdb.trades[0],
          createdTradeId: storeState.labeqdb.trades[0].id,
        },
      };
      result = LabEqDbsQuery.getCreatedTrade(storeState);
      expect(result.id).toBe('TRADEID1');
    });
  });

  describe('getCreatedTradeId', () => {
    it("getCreatedTradeId() should return the current 'created' TRADE id", () => {
      let result = LabEqDbsQuery.getCreatedTradeId(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdTrade: storeState.labeqdb.trades[0],
          createdTradeId: storeState.labeqdb.trades[0].id,
        },
      };
      result = LabEqDbsQuery.getCreatedTradeId(storeState);
      expect(result).toBe('TRADEID1');
    });
  });

  describe('getUpdatedTrade', () => {
    it("getUpdatedTrade() should return the current 'updated' item", () => {
      let result = LabEqDbsQuery.getUpdatedTrade(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedTrade: storeState.labeqdb.trades[0],
        },
      };
      result = LabEqDbsQuery.getUpdatedTrade(storeState);
      expect(result.id).toBe('TRADEID1');
    });
  });

  describe('getDeletedTrade', () => {
    it("getDeletedTrade() should return the current 'deleted' item", () => {
      let result = LabEqDbsQuery.getDeletedTrade(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          deletedTradeId: storeState.labeqdb.trades[0].id,
        },
      };
      result = LabEqDbsQuery.getDeletedTrade(storeState);
      expect(result).toBe('TRADEID1');
    });
  });

  describe('getAllCrews', () => {
    it('getAllCrews should return the list of crews', () => {
      const results = LabEqDbsQuery.getAllCrews(storeState);
      const tradeId = getCrewsId(results[1]);

      expect(results.length).toBe(3);
      expect(tradeId).toBe('CREWID2');
    });
  });

  describe('getCrewLoaded', () => {
    it("getCrewsLoaded() should return the current ' LabEqCrew Loaded' status", () => {
      const result = LabEqDbsQuery.getCrewLoaded(storeState);

      expect(result).toBe(true);
    });
  });

  describe('getCrewError', () => {
    it("getCrewsError() should return the current 'LabEqCrew Load Error' storeState", () => {
      const result = LabEqDbsQuery.getCrewError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });

  describe('getUpdatedCrewError', () => {
    it("getUpdateCrewError() should return the current 'updatederror' storeState", () => {
      let result = LabEqDbsQuery.getUpdatedCrewError(storeState);
      expect(result).toBeUndefined();
      const LabEqCrew = new LabEqCrewDto();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedCrewError: { LabEqCrew: LabEqCrew, error: 'error' },
        },
      };

      result = LabEqDbsQuery.getUpdatedCrewError(storeState);
      expect(result.error).toBe('error');
      expect(result.LabEqCrew).toBe(LabEqCrew);
    });
  });

  describe('getCreatedCrew', () => {
    it("getCreatedCrew() should return the current 'created' item", () => {
      let result = LabEqDbsQuery.getCreatedCrew(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdCrew: storeState.labeqdb.crewList[0],
          createdCrewId: storeState.labeqdb.crewList[0].id,
        },
      };
      result = LabEqDbsQuery.getCreatedCrew(storeState);
      expect(result.id).toBe('CREWID1');
    });
  });

  describe('getCrewCreatedId', () => {
    it("getCreatedCrewId() should return the current 'created' CREW id", () => {
      let result = LabEqDbsQuery.getCrewCreatedId(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdCrew: storeState.labeqdb.crewList[0],
          createdCrewId: storeState.labeqdb.crewList[0].id,
        },
      };
      result = LabEqDbsQuery.getCrewCreatedId(storeState);
      expect(result).toBe('CREWID1');
    });
  });

  describe('getUpdatedCrew', () => {
    it("getUpdatedCrew() should return the current 'updated' item", () => {
      let result = LabEqDbsQuery.getUpdatedCrew(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedCrew: storeState.labeqdb.crewList[0],
        },
      };
      result = LabEqDbsQuery.getUpdatedCrew(storeState);
      expect(result.id).toBe('CREWID1');
    });
  });

  describe('getDeletedCrew', () => {
    it("getDeletedCrew() should return the current 'deleted' item", () => {
      let result = LabEqDbsQuery.getDeletedCrew(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          deletedCrewId: storeState.labeqdb.crewList[0].id,
        },
      };
      result = LabEqDbsQuery.getDeletedCrew(storeState);
      expect(result).toBe('CREWID1');
    });
  });

  describe('getAllBlendedRateTables', () => {
    it('getAllBlendedRateTables should return the list of BlendedRateTable', () => {
      const results = LabEqDbsQuery.getAllBlendedRateTables(storeState);
      const blendedRateTableId = getBlendedRateTableId(results[1]);

      expect(results.length).toBe(3);
      expect(blendedRateTableId).toBe('BlendedRateTableId 2');
    });
  });

  describe('getBlendedRateTablesLoaded', () => {
    it("getBlendedRateTablesLoaded() should return the current 'BlendedRateTable Loaded' status", () => {
      const result = LabEqDbsQuery.getBlendedRateTablesLoaded(storeState);

      expect(result).toBe(true);
    });
  });

  describe('getBlendedRateTableError', () => {
    it("getBlendedRateTableError() should return the current 'BlendedRateTable Load Error' storeState", () => {
      const result = LabEqDbsQuery.getBlendedRateTableError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });

  describe('getUpdatedBlendedRateTableError', () => {
    it("getUpdateBlendedRateTableError() should return the current 'updatederror' storeState", () => {
      let result = LabEqDbsQuery.getUpdatedBlendedRateTableError(storeState);
      expect(result).toBeUndefined();
      const blendedRateTable = new LabEqBlendedRateTableDto();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedBlendedRateTableError: { LabEqBlendedRateTable: blendedRateTable, error: 'error' },
        },
      };

      result = LabEqDbsQuery.getUpdatedBlendedRateTableError(storeState);
      expect(result.error).toBe('error');
      expect(result.LabEqBlendedRateTable).toBe(blendedRateTable);
    });
  });

  describe('getCreatedBlendedRateTable', () => {
    it("getCreatedBlendedRateTable() should return the current 'created' item", () => {
      let result = LabEqDbsQuery.getCreatedBlendedRateTable(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdBlendedRateTable: storeState.labeqdb.blendedRateTable[0],
          createdBlendedRateTableId: storeState.labeqdb.blendedRateTable[0].id,
        },
      };
      result = LabEqDbsQuery.getCreatedBlendedRateTable(storeState);
      expect(result.id).toBe('BlendedRateTableId 1');
    });
  });

  describe('getBlendedRateTableCreatedId', () => {
    it("getCreatedBlendedRateTableId() should return the current 'created' BlendedRateTable id", () => {
      let result = LabEqDbsQuery.getBlendedRateTableCreatedId(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdBlendedRateTable: storeState.labeqdb.blendedRateTable[0],
          createdBlendedRateTableId: storeState.labeqdb.blendedRateTable[0].id,
        },
      };
      result = LabEqDbsQuery.getBlendedRateTableCreatedId(storeState);
      expect(result).toBe('BlendedRateTableId 1');
    });
  });

  describe('getUpdatedBlendedRateTable', () => {
    it("getBlendedRateTableCrew() should return the current 'updated' item", () => {
      let result = LabEqDbsQuery.getUpdatedBlendedRateTable(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedBlendedRateTable: storeState.labeqdb.blendedRateTable[0],
        },
      };
      result = LabEqDbsQuery.getUpdatedBlendedRateTable(storeState);
      expect(result.id).toBe('BlendedRateTableId 1');
    });
  });

  describe('getDeletedBlendedRateTable', () => {
    it("getDeletedBlendedRateTable() should return the current 'deleted' item", () => {
      let result = LabEqDbsQuery.getDeletedBlendedRateTable(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          deletedBlendedRateTableId: storeState.labeqdb.blendedRateTable[0].id,
        },
      };
      result = LabEqDbsQuery.getDeletedBlendedRateTable(storeState);
      expect(result).toBe('BlendedRateTableId 1');
    });
  });

  describe('getAllRateTables', () => {
    it('getAllRateTables should return the list of rateTables', () => {
      const results = LabEqDbsQuery.getAllRateTables(storeState);
      const rateTableId = getRateTableId(results[1]);

      expect(results.length).toBe(3);
      expect(rateTableId).toBe('RATETABLEID2');
    });
  });

  describe('getRateTablesLoaded', () => {
    it("getRateTablesLoaded() should return the current ' LabEqDbs Loaded' status", () => {
      const result = LabEqDbsQuery.getRateTablesLoaded(storeState);

      expect(result).toBe(true);
    });
  });

  describe('getRateTableError', () => {
    it("getRateTableError() should return the current 'LabEqDbs Load Error' storeState", () => {
      const result = LabEqDbsQuery.getRateTableError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });

  describe('getUpdatedRateTableError', () => {
    it("getUpdatedRateTableError() should return the current 'updatederror' storeState", () => {
      let result = LabEqDbsQuery.getUpdatedRateTableError(storeState);
      expect(result).toBeUndefined();
      const LabEqRateTable = new LabEqRateTableDto();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedRateTableError: { LabEqRateTable: LabEqRateTable, error: 'error' },
        },
      };

      result = LabEqDbsQuery.getUpdatedRateTableError(storeState);
      expect(result.error).toBe('error');
      expect(result.LabEqRateTable).toEqual(LabEqRateTable);
    });
  });

  describe('getCreatedRateTable', () => {
    it("getCreatedRateTable() should return the current 'created' item", () => {
      let result = LabEqDbsQuery.getCreatedRateTable(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdRateTable: storeState.labeqdb.rateTablesList[0],
          createdRateTableId: storeState.labeqdb.rateTablesList[0].id,
        },
      };
      result = LabEqDbsQuery.getCreatedRateTable(storeState);
      expect(result.id).toBe('RATETABLEID1');
    });
  });

  describe('getRateTableCreatedId', () => {
    it("getCreatedRateTableId() should return the current 'created' RateTable id", () => {
      let result = LabEqDbsQuery.getRateTableCreatedId(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdRateTable: storeState.labeqdb.rateTablesList[0],
          createdRateTableId: storeState.labeqdb.rateTablesList[0].id,
        },
      };
      result = LabEqDbsQuery.getRateTableCreatedId(storeState);
      expect(result).toBe('RATETABLEID1');
    });
  });

  describe('getUpdatedRateTable', () => {
    it("getUpdatedRateTable() should return the current 'updated' item", () => {
      let result = LabEqDbsQuery.getUpdatedRateTable(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedRateTable: storeState.labeqdb.rateTablesList[0],
        },
      };
      result = LabEqDbsQuery.getUpdatedRateTable(storeState);
      expect(result.id).toBe('RATETABLEID1');
    });

    it('getUpdatedRateTable() should return undefined while column operations are pending', () => {
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedRateTable: storeState.labeqdb.rateTablesList[0],
          pendingColumnOps: 2,
        },
      };
      const result = LabEqDbsQuery.getUpdatedRateTable(storeState);
      expect(result).toBeUndefined();
    });
  });

  describe('getPendingColumnOps', () => {
    it("getPendingColumnOps() should return the current 'pendingColumnOps' count", () => {
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          pendingColumnOps: 3,
        },
      };
      const result = LabEqDbsQuery.getPendingColumnOps(storeState);
      expect(result).toBe(3);
    });
  });

  describe('getColumnOperationsFailed', () => {
    it('should return true only after a failed column operation batch has settled', () => {
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          columnOperationFailedInBatch: true,
          pendingColumnOps: 1,
        },
      };

      expect(LabEqDbsQuery.getColumnOperationsFailed(storeState)).toBeFalsy();

      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          pendingColumnOps: 0,
        },
      };

      expect(LabEqDbsQuery.getColumnOperationsFailed(storeState)).toBeTruthy();
    });

    it('should return false when the settled batch has no failures', () => {
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          columnOperationFailedInBatch: false,
          pendingColumnOps: 0,
        },
      };

      expect(LabEqDbsQuery.getColumnOperationsFailed(storeState)).toBeFalsy();
    });
  });

  describe('getDeletedRateTable', () => {
    it("getDeletedRateTable() should return the current 'deleted' item", () => {
      let result = LabEqDbsQuery.getDeletedRateTable(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          deletedRateTableId: storeState.labeqdb.rateTablesList[0].id,
        },
      };
      result = LabEqDbsQuery.getDeletedRateTable(storeState);
      expect(result).toBe('RATETABLEID1');
    });
  });

  describe('getAllRateTableMembers', () => {
    it('getAllRateTableMembers should return the list of rateTablemembers', () => {
      const results = LabEqDbsQuery.getAllRateTableMembers(storeState);
      const rateTableMemberId = getRateTableMemberId(results[1]);

      expect(results.length).toBe(3);
      expect(rateTableMemberId).toBe('RATETABLEMEMBERID2');
    });
  });

  describe('getRateTableMembersLoaded', () => {
    it("getRateTableMembersLoaded() should return the current ' rateTablemembers Loaded' status", () => {
      const result = LabEqDbsQuery.getRateTableMembersLoaded(storeState);

      expect(result).toBe(true);
    });
  });

  describe('getRateTableMemberError', () => {
    it("getRateTableMemberError() should return the current 'rateTablemembers Load Error' storeState", () => {
      const result = LabEqDbsQuery.getRateTableMemberError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });

  describe('getUpdatedRateTableMemberError', () => {
    it("getUpdatedRateTableMemberError() should return the current 'updatederror' storeState", () => {
      let result = LabEqDbsQuery.getUpdatedRateTableMemberError(storeState);
      expect(result).toBeUndefined();
      const LabEqRateTable = new LabEqRateTableMemberDto();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedRateTableMemberError: { LabEqRateTableMember: LabEqRateTable, error: 'error' },
        },
      };

      result = LabEqDbsQuery.getUpdatedRateTableMemberError(storeState);
      expect(result.error).toBe('error');
      expect(result.LabEqRateTableMember).toEqual(LabEqRateTable);
    });

    xit("getUpdatedRateTableMemberError() should return the current 'updatederror' storeState", () => {
      let result = LabEqDbsQuery.getUpdatedRateTableMemberError(storeState);
      expect(result).toBeUndefined();
      const LabEqRateTable = new LabEqRateTableMemberDto();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedRateTableMembersError: { LabEqRateTable: LabEqRateTable, error: 'error' },
        },
      };

      result = LabEqDbsQuery.getUpdatedRateTableMemberError(storeState);
      expect(result.error).toBe('error');
      expect(result.LabEqRateTableMember).toBe(LabEqRateTable);
    });
  });

  describe('getCreatedRateTableMember', () => {
    it("getCreatedRateTableMember() should return the current 'created' item", () => {
      let result = LabEqDbsQuery.getCreatedRateTableMember(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdRateTableMember: storeState.labeqdb.rateTableMembersList[0],
          createdRateTableMemberId: storeState.labeqdb.rateTableMembersList[0].id,
        },
      };
      result = LabEqDbsQuery.getCreatedRateTableMember(storeState);
      expect(result.id).toBe('RATETABLEMEMBERID1');
    });
  });

  describe('getRateTableMemberCreatedId', () => {
    it("getRateTableMemberCreatedId() should return the current 'created' RateTableMember id", () => {
      let result = LabEqDbsQuery.getRateTableMemberCreatedId(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          createdRateTableMember: storeState.labeqdb.rateTableMembersList[0],
          createdRateTableMemberId: storeState.labeqdb.rateTableMembersList[0].id,
        },
      };
      result = LabEqDbsQuery.getRateTableMemberCreatedId(storeState);
      expect(result).toBe('RATETABLEMEMBERID1');
    });
  });

  describe('getUpdatedRateTableMember', () => {
    it("getUpdatedRateTableMember() should return the current 'updated' item", () => {
      let result = LabEqDbsQuery.getUpdatedRateTableMember(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          updatedRateTableMember: storeState.labeqdb.rateTableMembersList[0],
        },
      };
      result = LabEqDbsQuery.getUpdatedRateTableMember(storeState);
      expect(result.id).toBe('RATETABLEMEMBERID1');
    });
  });

  describe('getDeletedRateTableMembers', () => {
    it("getDeletedRateTableMember() should return the current 'deleted' item", () => {
      let result = LabEqDbsQuery.getDeletedRateTableMembers(storeState);
      expect(result).toBeUndefined();
      storeState = {
        labeqdb: {
          ...storeState.labeqdb,
          deletedRateTableMemberId: storeState.labeqdb.rateTableMembersList[0].id,
        },
      };
      result = LabEqDbsQuery.getDeletedRateTableMembers(storeState);
      expect(result).toBe('RATETABLEMEMBERID1');
    });
  });
});
