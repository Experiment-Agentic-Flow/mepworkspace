import { initialLabEqDbState, reducer } from './labeqdb.reducer';
import { LabEqDbsState } from './lab-eq-dbs-state.interface';
import { LabEqDbDto, LabEqType } from '../models/dto/lab-eq-db-dto';
import * as LabEqActions from './labeqdb.actions';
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

describe('LabEqDbs Reducer', () => {
  let createLabEqDb;
  let createLabEqTrade;
  let createLabeqCrew;
  let createBlendedRateTable;
  let createLabeqRateTable;

  beforeEach(() => {
    createLabEqDb = (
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
    createLabEqTrade = (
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
    createLabeqCrew = (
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
    createBlendedRateTable = (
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
    createLabeqRateTable = (
      id: string,
      databaseId: string,
      code: string = '',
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
  });

  const createLabeqRateTableMember = (
    id: string,
    databaseId: string,
    rateTableId: string = '12',
    tradeId: string = '34',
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

  describe('laborDatabases', () => {
    it('should set loadedLaborDatabases as false on LoadLabEqDbs', () => {
      const state = { loadedLaborDatabases: true };
      const action = LabEqActions.LoadLabEqDbs();
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.loadedLaborDatabases).toBe(false);
    });

    it('should set error & clear existing(if any) on LabEqDbsLoadError', () => {
      const LabEqDbss = [createLabEqDb('PRODUCT-AAA'), createLabEqDb('PRODUCT-zzz')];
      const state = {
        laborDatabases: LabEqDbss,
        loadedLaborDatabases: true,
        databaseError: undefined,
      };

      const action = LabEqActions.LabEqDbsLoadError({ error: 'load error' });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.loadedLaborDatabases).toBe(false);
      expect(result.laborDatabases.length).toBe(0);
      expect(result.databaseError).toEqual('load error');
    });

    it('should return set the list of known LabEqDbs', () => {
      const LabEqDbss = [createLabEqDb('PRODUCT-AAA'), createLabEqDb('PRODUCT-zzz')];
      const action = LabEqActions.LabEqDbsLoaded({ payload: LabEqDbss });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.loadedLaborDatabases).toBe(true);
      expect(result.laborDatabases.length).toBe(2);
    });

    it('should create LabEqDb', () => {
      const LabEqDb = createLabEqDb('PRODUCT-AAA');
      const action = LabEqActions.LabEqDbCreated({ payload: LabEqDb });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.laborDatabases.length).toBe(1);
      expect(result.createdDb.id).toBe(LabEqDb.id);
      expect(result.createdDbId).toBe(LabEqDb.id);
    });

    it('should delete LabEqDb', () => {
      const LabEqDbs = [createLabEqDb('PRODUCT-AAA')];
      const state = { laborDatabases: LabEqDbs };
      const deleteId = LabEqDbs[0].id;
      const result: LabEqDbsState = reducer(<any>state, LabEqActions.LabEqDbDeleted({ id: deleteId }));
      expect(result.laborDatabases.length).toBe(0);
    });

    it('should update LabEqDb', () => {
      const LabEqDbs = [createLabEqDb('PRODUCT-AAA', 'PRODUCT-AAA')];
      const state = { laborDatabases: LabEqDbs };

      const LabEqDb = LabEqDbs[0];
      LabEqDb.name = 'PRODUCT-AA';

      const action = LabEqActions.LabEqDbUpdated({ payload: LabEqDb });
      const result: LabEqDbsState = reducer(<any>state, action);
      expect(result.laborDatabases[0].name).toBe('PRODUCT-AA');
    });
  });

  describe('trades', () => {
    it('should set loadedTrades as false on LoadTrades', () => {
      const state = { loadedTrades: true };
      const action = LabEqActions.LoadTrades({ payload: 'DBID' });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.loadedTrades).toBe(false);
    });

    it('should set error & clear existing(if any) on TradesLoadError', () => {
      const LabEqTrades = [createLabEqTrade('TRADEID 1', 'DBID'), createLabEqDb('TRADEID 1', 'DBID')];
      const state = {
        trades: LabEqTrades,
        loadedTrades: true,
        errorOnTrades: undefined,
      };

      const action = LabEqActions.TradesLoadError({ error: 'load error' });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.loadedTrades).toBe(false);
      expect(result.trades.length).toBe(0);
      expect(result.errorOnTrades).toEqual('load error');
    });

    it('should return set the list of known trades', () => {
      const LabEqTrades = [createLabEqTrade('TRADEID 1', 'DBID'), createLabEqDb('TRADEID 1', 'DBID')];
      const action = LabEqActions.TradesLoaded({ payload: LabEqTrades });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.loadedTrades).toBe(true);
      expect(result.trades.length).toBe(2);
    });

    it('should create Trade', () => {
      const LabEqTrade = createLabEqTrade('TRADEID 1', 'DBID');
      const action = LabEqActions.TradeCreated({ payload: LabEqTrade });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.trades.length).toBe(1);
      expect(result.createdTrade.id).toBe(LabEqTrade.id);
      expect(result.createdTradeId).toBe(LabEqTrade.id);
    });

    it('should delete Trade', () => {
      const LabEqTrades = [createLabEqTrade('TRADEID 1', 'DBID')];
      const state = { trades: LabEqTrades };
      const deleteId = LabEqTrades[0].id;
      const result: LabEqDbsState = reducer(<any>state, LabEqActions.TradeDeleted({ id: deleteId }));
      expect(result.trades.length).toBe(0);
    });

    it('should update Trade', () => {
      const LabEqTrades = [createLabEqTrade('TRADEID 1', 'DBID')];
      const state = { trades: LabEqTrades };

      const LabEqTrade = LabEqTrades[0];
      LabEqTrade.name = 'UPDATEd-TRADE-ID';

      const action = LabEqActions.TradeUpdated({ payload: LabEqTrade });
      const result: LabEqDbsState = reducer(<any>state, action);
      expect(result.trades[0].name).toBe(LabEqTrade.name);
    });
  });

  describe('crewList', () => {
    it('should set loadedCrews as false on LoadCrews', () => {
      const state = { crewLoaded: true };
      const action = LabEqActions.LoadCrews({ payload: 'DBID' });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.crewLoaded).toBe(false);
    });

    it('should set error & clear existing(if any) on CrewsLoadedError', () => {
      const LabEqCrews = [createLabeqCrew('CREWID 1', 'DBID'), createLabeqCrew('CREWID 1', 'DBID')];
      const state = {
        crewList: LabEqCrews,
        crewLoaded: true,
        errorOnCrewLoad: undefined,
      };
      const action = LabEqActions.CrewLoadError({ error: 'load error' });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.crewLoaded).toBe(false);
      expect(result.crewList.length).toBe(0);
      expect(result.errorOnCrewLoad).toEqual('load error');
    });

    it('should return set the list of known crews', () => {
      const LabEqCrews = [createLabeqCrew('CREWID 1', 'DBID'), createLabeqCrew('CREWID 1', 'DBID')];
      const action = LabEqActions.CrewsLoaded({ payload: LabEqCrews });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.crewLoaded).toBe(true);
      expect(result.crewList.length).toBe(2);
    });

    it('should create Crew', () => {
      const LabEqCrew = createLabeqCrew('CREWID 1', 'DBID');
      const action = LabEqActions.CrewCreated({ payload: LabEqCrew });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.crewList.length).toBe(1);
      expect(result.createdCrew.id).toBe(LabEqCrew.id);
      expect(result.createdCrewId).toBe(LabEqCrew.id);
    });

    it('should delete Crew', () => {
      const LabEqCrews = [createLabeqCrew('CREWID 1', 'DBID')];
      const state = { crewList: LabEqCrews };
      const deleteId = LabEqCrews[0].id;
      const result: LabEqDbsState = reducer(<any>state, LabEqActions.CrewDeleted({ id: deleteId }));
      expect(result.crewList.length).toBe(0);
    });

    it('should update Crew', () => {
      const LabEqCrews = [createLabeqCrew('CREWID 1', 'DBID')];
      const state = { crewList: LabEqCrews };
      const LabEqCrew = LabEqCrews[0];
      LabEqCrew.name = 'UPDATEd-CREW-ID';
      const action = LabEqActions.CrewUpdated({ payload: LabEqCrew });
      const result: LabEqDbsState = reducer(<any>state, action);
      expect(result.crewList[0].name).toBe(LabEqCrew.name);
    });
  });

  describe('blendedRateTable', () => {
    it('should set loadedBlendedRateTable as false on LoadBlendedRateTable', () => {
      const state = { blendedRateTablesLoaded: true };
      const action = LabEqActions.LoadBlendedRateTable({ payload: 'DBID' });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.blendedRateTablesLoaded).toBe(false);
    });

    it('should set error & clear existing(if any) on BlendedRateTablesLoadedError', () => {
      const BlendedRateTable = [
        createBlendedRateTable('BlendedRateTable 1', 'DBID'),
        createBlendedRateTable('BlendedRateTable 2', 'DBID'),
      ];
      const state = {
        blendedRateTable: BlendedRateTable,
        blendedRateTablesLoaded: true,
        errorOnBlendedRateTable: undefined,
      };
      const action = LabEqActions.BlendedRateTableLoadError({ error: 'load error' });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.blendedRateTablesLoaded).toBe(false);
      expect(result.blendedRateTable.length).toBe(0);
    });

    it('should return set the list of known BlendedRateTable', () => {
      const BlendedRateTable = [
        createBlendedRateTable('BlendedRateTable 1', 'DBID'),
        createBlendedRateTable('BlendedRateTable 2', 'DBID'),
      ];
      const action = LabEqActions.BlendedRateTablesLoaded({ payload: BlendedRateTable });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.blendedRateTablesLoaded).toBe(true);
      expect(result.blendedRateTable.length).toBe(2);
    });

    it('should create BlendedRateTable', () => {
      const BlendedRateTable = createBlendedRateTable('BlendedRateTable 1', 'DBID');
      const action = LabEqActions.BlendedRateTableCreated({ payload: BlendedRateTable });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.blendedRateTable.length).toBe(1);
      expect(result.createdBlendedRateTable.id).toBe(BlendedRateTable.id);
      expect(result.createdBlendedRateTableId).toBe(BlendedRateTable.id);
    });

    it('should delete BlendedRateTable', () => {
      const BlendedRateTable = [createBlendedRateTable('BlendedRateTable 1', 'DBID')];
      const state = { blendedRateTable: BlendedRateTable };
      const deleteId = BlendedRateTable[0].id;
      const result: LabEqDbsState = reducer(<any>state, LabEqActions.BlendedRateTableDeleted({ id: deleteId }));
      expect(result.blendedRateTable.length).toBe(0);
    });

    it('should update BlendedRateTable', () => {
      const BlendedRateTable = [createBlendedRateTable('BlendedRateTable 1', 'DBID')];
      const state = { blendedRateTable: BlendedRateTable };
      const blendedRateTable = BlendedRateTable[0];
      blendedRateTable.name = 'Updated-BlendedRateTable-Id';
      const action = LabEqActions.BlendedRateTableUpdated({ payload: blendedRateTable });
      const result: LabEqDbsState = reducer(<any>state, action);
      expect(result.blendedRateTable[0].name).toBe(blendedRateTable.name);
    });
  });

  describe('rateTablesList', () => {
    it('should set loadedRateTables as false on LoadRateTables', () => {
      const state = { RateTableLoaded: true };
      const action = LabEqActions.LoadRateTables({ payload: 'DBID' });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.rateTablesLoaded).toBe(false);
    });

    it('should set error & clear existing(if any) on RateTablesLoadedError', () => {
      const LabEqRateTables = [
        createLabeqRateTable('RATETABLEID 1', 'DBID'),
        createLabeqRateTable('RATETABLEID 1', 'DBID'),
      ];
      const state = {
        rateTablesList: LabEqRateTables,
        rateTablesLoaded: true,
        errorOnRateTableLoad: undefined,
      };
      const action = LabEqActions.RateTablesLoadError({ error: 'load error' });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.rateTablesLoaded).toBe(false);
      expect(result.rateTablesList.length).toBe(0);
      expect(result.errorOnRateTableLoad).toEqual('load error');
    });

    it('should return set the list of known RateTables', () => {
      const LabEqRateTables = [
        createLabeqRateTable('RATETABLEID 1', 'DBID'),
        createLabeqRateTable('RATETABLEID 1', 'DBID'),
      ];
      const action = LabEqActions.RateTablesLoaded({ payload: LabEqRateTables });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.rateTablesLoaded).toBe(true);
      expect(result.rateTablesList.length).toBe(2);
    });

    it('should create RateTable', () => {
      const LabEqRateTable = createLabeqRateTable('RATETABLEID 1', 'DBID');
      const action = LabEqActions.RateTableCreated({ payload: LabEqRateTable });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.rateTablesList.length).toBe(1);
      expect(result.createdRateTable.id).toBe(LabEqRateTable.id);
      expect(result.createdRateTableId).toBe(LabEqRateTable.id);
    });

    it('should delete RateTable', () => {
      const LabEqRateTables = [createLabeqRateTable('RATETABLEID 1', 'DBID')];
      const state = { rateTablesList: LabEqRateTables };
      const deleteId = LabEqRateTables[0].id;
      const result: LabEqDbsState = reducer(<any>state, LabEqActions.RateTableDeleted({ id: deleteId }));
      expect(result.rateTablesList.length).toBe(0);
    });

    it('should update RateTable', () => {
      const LabEqRateTables = [createLabeqRateTable('RATETABLEID 1', 'DBID')];
      const state = { rateTablesList: LabEqRateTables };
      const LabEqRateTable = LabEqRateTables[0];
      LabEqRateTable.name = 'UPDATED-RATETABLE-ID';
      const action = LabEqActions.RateTableUpdated({ payload: LabEqRateTable });
      const result: LabEqDbsState = reducer(<any>state, action);
      expect(result.rateTablesList[0].name).toBe(LabEqRateTable.name);
    });

    it('should update rateTablesList and updatedRateTable state', () => {
      const labEqRateTables: LabEqRateTableDto[] = [createLabeqRateTable('RATETABLEID 1', 'DBID')];
      const baseRateColumn1 = new BaseRateColumn();
      baseRateColumn1.id = 'br-1-id';
      baseRateColumn1.name = 'br-1-name';
      labEqRateTables[0].baseRateColumns.push(baseRateColumn1);

      const state = { rateTablesList: labEqRateTables };

      const baseRateColumn2 = new BaseRateColumn();
      baseRateColumn2.id = 'br-2-id';
      baseRateColumn2.name = 'br-2-name';

      const labEqRateTable = new LabEqRateTableDto();
      labEqRateTable.id = 'RATETABLEID 1';
      labEqRateTable.baseRateColumns = [];
      labEqRateTable.baseRateColumns.push(baseRateColumn2);

      const action = LabEqActions.BaseRateColumnAdded({ payload: labEqRateTable });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.rateTablesList[0]).toBe(labEqRateTable);
      expect(result.updatedRateTable).toBe(labEqRateTable);
    });
  });

  describe('rateTableMembersList', () => {
    it('should set loadedRateTableMembers as false on LoadRateTableMembers', () => {
      const state = { RateTableMembersLoaded: true };
      const action = LabEqActions.LoadRateTableMembers({ payload: 'DBID' });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.rateTableMembersLoaded).toBe(false);
    });

    it('should set error & clear existing(if any) on RateTableMembersLoadedError', () => {
      const LabEqRateTableMembers = [
        createLabeqRateTableMember('RATETABLEMEMBERID 1', 'DBID'),
        createLabeqRateTableMember('RATETABLEMEMBERID 1', 'DBID'),
      ];
      const state = {
        rateTableMembersList: LabEqRateTableMembers,
        rateTableMembersLoaded: true,
        errorOnRateTableMembersLoad: undefined,
      };
      const action = LabEqActions.RateTableMembersLoadError({ error: 'load error' });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.rateTableMembersLoaded).toBe(false);
      expect(result.rateTableMembersList.length).toBe(0);
      expect(result.errorOnRateTableMembersLoad).toEqual('load error');
    });

    it('should return set the list of known RateTableMembers', () => {
      const LabEqRateTableMembers = [
        createLabeqRateTableMember('RATETABLEMEMBERID 1', 'DBID'),
        createLabeqRateTableMember('RATETABLEMEMBERID 1', 'DBID'),
      ];
      const action = LabEqActions.RateTableMembersLoaded({ payload: LabEqRateTableMembers });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.rateTableMembersLoaded).toBe(true);
      expect(result.rateTableMembersList.length).toBe(2);
    });

    it('should create RateTableMember', () => {
      const RateTableMember = createLabeqRateTableMember('RateTableMember 1', 'DBID');
      const action = LabEqActions.RateTableMemberCreated({ payload: RateTableMember });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);
      expect(result.rateTableMembersList.length).toBe(1);
    });

    it('should delete rateTableMembers', () => {
      const rateTableMembers = [createLabeqRateTableMember('RateTableMember 1', 'DBID')];
      const state = { rateTableMembersList: rateTableMembers };
      const result: LabEqDbsState = reducer(
        <any>state,
        LabEqActions.RateTableMembersDeleted({ ids: ['RateTableMember 1'] })
      );
      expect(result.rateTableMembersList.length).toBe(0);
    });

    it('should update RateTableMembers', () => {
      const LabEqRateTableMembers = [createLabeqRateTableMember('RATETABLEID 1', 'DBID')];
      const state = { rateTableMembersList: LabEqRateTableMembers };
      const LabEqRateTableMember = LabEqRateTableMembers[0];
      LabEqRateTableMember.databaseId = 'UPDATED-RATETABLE-ID';
      const action = LabEqActions.RateTableMemberUpdated({ payload: [LabEqRateTableMember] });
      const result: LabEqDbsState = reducer(<any>state, action);
      expect(result.rateTableMembersList[0].databaseId).toBe(LabEqRateTableMember.databaseId);
    });
  });

  describe('pendingColumnOps', () => {
    it('should increment when a user rate column add or remove is dispatched', () => {
      const column = new UserRateColumn();
      let result = reducer(initialLabEqDbState, LabEqActions.UserRateColumnAdd({ rateTableId: '1', payload: column }));
      expect(result.pendingColumnOps).toBe(1);

      result = reducer(result, LabEqActions.UserRateColumnRemove({ rateTableId: '1', payload: column }));
      expect(result.pendingColumnOps).toBe(2);
    });

    it('should increment when a base rate column add or remove is dispatched', () => {
      const column = new BaseRateColumn();
      let result = reducer(initialLabEqDbState, LabEqActions.BaseRateColumnAdd({ rateTableId: '1', payload: column }));
      expect(result.pendingColumnOps).toBe(1);

      result = reducer(result, LabEqActions.BaseRateColumnRemove({ rateTableId: '1', payload: column }));
      expect(result.pendingColumnOps).toBe(2);
    });

    it('should decrement when a user rate column operation succeeds or fails', () => {
      const table = new LabEqRateTableDto();
      table.id = 'RT1';
      const state: LabEqDbsState = { ...initialLabEqDbState, pendingColumnOps: 4 };

      let result = reducer(state, LabEqActions.UserRateColumnAdded({ payload: table }));
      expect(result.pendingColumnOps).toBe(3);

      result = reducer(result, LabEqActions.UserRateColumnRemoved({ payload: table }));
      expect(result.pendingColumnOps).toBe(2);

      result = reducer(
        result,
        LabEqActions.UserRateColumnAddError({
          error: 'err',
        })
      );
      expect(result.pendingColumnOps).toBe(1);

      result = reducer(
        result,
        LabEqActions.UserRateColumnRemoveError({
          error: 'err',
        })
      );
      expect(result.pendingColumnOps).toBe(0);
    });

    it('should decrement when a base rate column operation succeeds or fails', () => {
      const table = new LabEqRateTableDto();
      table.id = 'RT1';
      const state: LabEqDbsState = { ...initialLabEqDbState, pendingColumnOps: 4 };

      let result = reducer(state, LabEqActions.BaseRateColumnAdded({ payload: table }));
      expect(result.pendingColumnOps).toBe(3);

      result = reducer(result, LabEqActions.BaseRateColumnRemoved({ payload: table }));
      expect(result.pendingColumnOps).toBe(2);

      result = reducer(
        result,
        LabEqActions.BaseRateColumnAddError({
          error: 'err',
        })
      );
      expect(result.pendingColumnOps).toBe(1);

      result = reducer(
        result,
        LabEqActions.BaseRateColumnRemoveError({
          error: 'err',
        })
      );
      expect(result.pendingColumnOps).toBe(0);
    });

    it('should flag a batch when one or more column operations fail', () => {
      let result = reducer(
        initialLabEqDbState,
        LabEqActions.BaseRateColumnAdd({ rateTableId: 'RT1', payload: new BaseRateColumn() })
      );

      result = reducer(
        result,
        LabEqActions.UserRateColumnAdd({ rateTableId: 'RT1', payload: new UserRateColumn() })
      );

      result = reducer(
        result,
        LabEqActions.BaseRateColumnAddError({
          error: 'backend-error',
        })
      );

      expect(result.columnOperationFailedInBatch).toBeTruthy();
      expect(result.pendingColumnOps).toBe(1);

      result = reducer(result, LabEqActions.UserRateColumnAdded({ payload: new LabEqRateTableDto() }));

      expect(result.pendingColumnOps).toBe(0);
      expect(result.columnOperationFailedInBatch).toBeTruthy();
    });

    it('should not decrement below zero', () => {
      const table = new LabEqRateTableDto();
      table.id = 'RT1';
      const result = reducer(initialLabEqDbState, LabEqActions.UserRateColumnAdded({ payload: table }));
      expect(result.pendingColumnOps).toBe(0);
    });
  });

  describe('general', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = reducer(undefined, action);

      expect(result).toBe(initialLabEqDbState);
    });
  });
});
