import { LabEqDbsState, initialLabEqDbState, reducer } from './labeqdb.reducer';
import { LabEqDbDto, LabEqType } from '../models/dto/labeqdbdto';
import * as LabEqActions from './labeqdb.actions';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';
import { CrewMember, LabEqCrewDto } from '../models/dto/labeqcrewdto';
import { LabEqBlendedRateTableDto, RateTableBlend } from '../models/dto/labeqblendedratetabledto';
import { BaseRateColumn, LabEqRateTableDto, UserRateColumn } from '../models/dto/labeqratetabledto';
import { LabEqRateTableMemberDto, MemberBaseRate, MemberUserRate } from '../models/dto/labeqratetablememberdto';

describe('LabEqDbs Reducer', () => {
  let createLabEqDb;
  let createLabEqTrade;
  let createLabeqCrew;
  let createBlendedRateTable;
  let createLabeqRatetable;
  let createLabeqRatetableMember;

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
      lastModified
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
      lastModified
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
        lastModified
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
        code,
        name,
        rateTableBlends,
        isDeleted,
        lastModified
    });
    createLabeqRatetable = (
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
  });

  createLabeqRatetableMember = (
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
      baseRates,
      userRates,
      isDeleted,
      lastModified
  });

  describe('valid LabEqDbs actions ', () => {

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
        databaseError: undefined
      };

      const action = LabEqActions.LabEqDbsLoadError({ error: "load error" });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.loadedLaborDatabases).toBe(false);
      expect(result.laborDatabases.length).toBe(0);
      expect(result.databaseError).toEqual("load error");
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
      expect(result.laborDatabases[0].name).toBe('PRODUCT-AA')
    });

  });

  describe('valid Trades actions ', () => {

    it('should set loadedTrades as false on LoadTrades', () => {
      const state = { loadedTrades: true };
      const action = LabEqActions.LoadTrades({payload:"DBID"});
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.loadedTrades).toBe(false);
    });

    it('should set error & clear existing(if any) on TradesLoadError', () => {
      const LabEqTrades = [createLabEqTrade('TRADEID 1','DBID'), createLabEqDb('TRADEID 1','DBID')];
      const state = {
        trades: LabEqTrades,
        loadedTrades: true,
        errorOnTrades: undefined
      };

      const action = LabEqActions.TradesLoadError({ error: "load error" });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.loadedTrades).toBe(false);
      expect(result.trades.length).toBe(0);
      expect(result.errorOnTrades).toEqual("load error");
    });


    it('should return set the list of known trades', () => {
      const LabEqTrades = [createLabEqTrade('TRADEID 1','DBID'), createLabEqDb('TRADEID 1','DBID')];
      const action = LabEqActions.TradesLoaded({ payload: LabEqTrades });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.loadedTrades).toBe(true);
      expect(result.trades.length).toBe(2);
    });

    it('should create Trade', () => {
      const LabEqTrade = createLabEqTrade('TRADEID 1','DBID');
      const action = LabEqActions.TradeCreated({ payload: LabEqTrade });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.trades.length).toBe(1);
      expect(result.createdTrade.id).toBe(LabEqTrade.id);
      expect(result.createdTradeId).toBe(LabEqTrade.id);
    });

    it('should delete Trade', () => {
      const LabEqTrades = [createLabEqTrade('TRADEID 1','DBID')];
      const state = { trades: LabEqTrades };
      const deleteId = LabEqTrades[0].id;
      const result: LabEqDbsState = reducer(<any>state, LabEqActions.TradeDeleted({ id: deleteId }));
      expect(result.trades.length).toBe(0);
    });

    it('should update Trade', () => {
      const LabEqTrades = [createLabEqTrade('TRADEID 1','DBID')];
      const state = { trades: LabEqTrades };

      const LabEqTrade = LabEqTrades[0];
      LabEqTrade.name = 'UPDATEd-TRADE-ID';

      const action = LabEqActions.TradeUpdated({ payload: LabEqTrade });
      const result: LabEqDbsState = reducer(<any>state, action);
      expect(result.trades[0].name).toBe(LabEqTrade.name)
    });

  });

  describe('valid Crews actions ', () => {
    it('should set loadedCrews as false on LoadCrews', () => {
      const state = { crewLoaded: true };
      const action = LabEqActions.LoadCrews({payload:"DBID"});
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.crewLoaded).toBe(false);
    });

    it('should set error & clear existing(if any) on CrewsLoadedError', () => {
      const LabEqCrews = [createLabeqCrew('CREWID 1','DBID'), createLabeqCrew('CREWID 1','DBID')];
      const state = {
        crewList: LabEqCrews,
        crewLoaded: true,
        errorOnCrewLoad: undefined
      };
      const action = LabEqActions.CrewLoadError({ error: "load error" });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.crewLoaded).toBe(false);
      expect(result.crewList.length).toBe(0);
      expect(result.errorOnCrewLoad).toEqual("load error");
    });

    it('should return set the list of known crews', () => {
      const LabEqCrews = [createLabeqCrew('CREWID 1','DBID'), createLabeqCrew('CREWID 1','DBID')];
      const action = LabEqActions.CrewsLoaded({ payload: LabEqCrews });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.crewLoaded).toBe(true);
      expect(result.crewList.length).toBe(2);
    });

    it('should create Crew', () => {
      const LabEqCrew = createLabeqCrew('CREWID 1','DBID');
      const action = LabEqActions.CrewCreated({ payload: LabEqCrew });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.crewList.length).toBe(1);
      expect(result.createdCrew.id).toBe(LabEqCrew.id);
      expect(result.createdCrewId).toBe(LabEqCrew.id);
    });

    it('should delete Crew', () => {
      const LabEqCrews = [createLabeqCrew('CREWID 1','DBID')];
      const state = { crewList: LabEqCrews };
      const deleteId = LabEqCrews[0].id;
      const result: LabEqDbsState = reducer(<any>state, LabEqActions.CrewDeleted({ id: deleteId }));
      expect(result.crewList.length).toBe(0);
    });

    it('should update Crew', () => {
      const LabEqCrews = [createLabeqCrew('CREWID 1','DBID')];
      const state = { crewList: LabEqCrews };
      const LabEqCrew = LabEqCrews[0];
      LabEqCrew.name = 'UPDATEd-CREW-ID';
      const action = LabEqActions.CrewUpdated({ payload: LabEqCrew });
      const result: LabEqDbsState = reducer(<any>state, action);
      expect(result.crewList[0].name).toBe(LabEqCrew.name)
    });
  });
  //BlendedRateTable
  describe('valid BlendedRateTable actions ', () => {
    it('should set loadedBlendedRateTable as false on LoadBlendedRateTable', () => {
      const state = { blendedRateTableLoaded: true };
      const action = LabEqActions.LoadBlendedRateTable({ payload: "DBID" });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.blendedRateTableLoaded).toBe(false);
    });

    it('should set error & clear existing(if any) on BlendedRateTableLoadedError', () => {
      const BlendedRateTable = [createBlendedRateTable('BlendedRateTable 1', 'DBID'), createBlendedRateTable('BlendedRateTable 2', 'DBID')];
      const state = {
        blendedRateTable: BlendedRateTable,
        blendedRateTableLoaded: true,
        errorOnBlendedRateTable: undefined
      };
      const action = LabEqActions.BlendedRateTableLoadError({ error: "load error" });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.blendedRateTableLoaded).toBe(false);
      expect(result.blendedRateTable.length).toBe(0);
    });

    it('should return set the list of known BlendedRateTable', () => {
      const BlendedRateTable = [createBlendedRateTable('BlendedRateTable 1', 'DBID'), createBlendedRateTable('BlendedRateTable 2', 'DBID')];
      const action = LabEqActions.BlendedRateTableLoaded({ payload: BlendedRateTable });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.blendedRateTableLoaded).toBe(true);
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
      expect(result.blendedRateTable[0].name).toBe(blendedRateTable.name)
    });
  });

  //Ratetables
  describe('valid Ratetables actions ', () => {
    it('should set loadedRatetables as false on LoadRatetables', () => {
      const state = { RatetableLoaded: true };
      const action = LabEqActions.LoadRatetables({payload:"DBID"});
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.ratetablesLoaded).toBe(false);
    });

    it('should set error & clear existing(if any) on RatetablesLoadedError', () => {
      const LabEqRatetables = [createLabeqRatetable('RATETABLEID 1','DBID'), createLabeqRatetable('RATETABLEID 1','DBID')];
      const state = {
        ratetablesList: LabEqRatetables,
        ratetablesLoaded: true,
        errorOnRatetableLoad: undefined
      };
      const action = LabEqActions.RatetablesLoadError({ error: "load error" });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.ratetablesLoaded).toBe(false);
      expect(result.ratetablesList.length).toBe(0);
      expect(result.errorOnRatetableLoad).toEqual("load error");
    });

    it('should return set the list of known Ratetables', () => {
      const LabEqRatetables = [createLabeqRatetable('RATETABLEID 1','DBID'), createLabeqRatetable('RATETABLEID 1','DBID')];
      const action = LabEqActions.RatetablesLoaded({ payload: LabEqRatetables });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.ratetablesLoaded).toBe(true);
      expect(result.ratetablesList.length).toBe(2);
    });

    it('should create Ratetable', () => {
      const LabEqRatetable = createLabeqRatetable('RATETABLEID 1','DBID');
      const action = LabEqActions.RatetableCreated({ payload: LabEqRatetable });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.ratetablesList.length).toBe(1);
      expect(result.createdRatetable.id).toBe(LabEqRatetable.id);
      expect(result.createdRatetableId).toBe(LabEqRatetable.id);
    });

    it('should delete Ratetable', () => {
      const LabEqRatetables = [createLabeqRatetable('RATETABLEID 1','DBID')];
      const state = { ratetablesList: LabEqRatetables };
      const deleteId = LabEqRatetables[0].id;
      const result: LabEqDbsState = reducer(<any>state, LabEqActions.RatetableDeleted({ id: deleteId }));
      expect(result.ratetablesList.length).toBe(0);
    });

    it('should update Ratetable', () => {
      const LabEqRatetables = [createLabeqRatetable('RATETABLEID 1','DBID')];
      const state = { ratetablesList: LabEqRatetables };
      const LabEqRatetable = LabEqRatetables[0];
      LabEqRatetable.name = 'UPDATED-RATETABLE-ID';
      const action = LabEqActions.RatetableUpdated({ payload: LabEqRatetable });
      const result: LabEqDbsState = reducer(<any>state, action);
      expect(result.ratetablesList[0].name).toBe(LabEqRatetable.name)
    });

  });

  //RatetableMembers
  describe('valid Ratetable members actions ', () => {
    it('should set loadedRatetableMembers as false on LoadRatetableMembers', () => {
      const state = { RatetableMembersLoaded: true };
      const action = LabEqActions.LoadRatetableMembers({payload:"DBID"});
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.ratetableMembersLoaded).toBe(false);
    });

    it('should set error & clear existing(if any) on RatetableMembersLoadedError', () => {
      const LabEqRatetableMembers = [createLabeqRatetableMember('RATETABLEMEMBERID 1','DBID'), createLabeqRatetableMember('RATETABLEMEMBERID 1','DBID')];
      const state = {
        ratetableMembersList: LabEqRatetableMembers,
        ratetableMembersLoaded: true,
        errorOnRatetableMembersLoad: undefined
      };
      const action = LabEqActions.RatetableMembersLoadError({ error: "load error" });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.ratetableMembersLoaded).toBe(false);
      expect(result.ratetableMembersList.length).toBe(0);
      expect(result.errorOnRatetableMembersLoad).toEqual("load error");
    });

    it('should return set the list of known RatetableMembers', () => {
      const LabEqRatetableMembers = [createLabeqRatetableMember('RATETABLEMEMBERID 1','DBID'), createLabeqRatetableMember('RATETABLEMEMBERID 1','DBID')];
      const action = LabEqActions.RatetableMembersLoaded({ payload: LabEqRatetableMembers });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.ratetableMembersLoaded).toBe(true);
      expect(result.ratetableMembersList.length).toBe(2);
    });

    it('should create RateTableMember', () => {
      const RateTableMember = createLabeqRatetableMember('RateTableMember 1', 'DBID');
      const action = LabEqActions.RatetableMembersCreated({ payload: RateTableMember });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);
      expect(result.ratetableMembersList.length).toBe(1);
    });

    it('should delete RatetableMember', () => {
      const RateTableMembers = [createLabeqRatetableMember('RateTableMember 1', 'DBID')];
      const state = { ratetableMembersList: RateTableMembers };
      const result: LabEqDbsState = reducer(<any>state, LabEqActions.RatetableMembersDeleted({ ids: ['RateTableMember 1'] }));
      expect(result.ratetableMembersList.length).toBe(0);
    });

    it('should update RatetableMembers', () => {
      const LabEqRatetableMembers = [createLabeqRatetableMember('RATETABLEID 1','DBID')];
      const state = { ratetableMembersList: LabEqRatetableMembers };
      const LabEqRatetableMember = LabEqRatetableMembers[0];
      LabEqRatetableMember.databaseId = 'UPDATED-RATETABLE-ID';
      const action = LabEqActions.RatetableMembersUpdated({ payload: LabEqRatetableMember });
      const result: LabEqDbsState = reducer(<any>state, action);
      expect(result.ratetableMembersList[0].databaseId).toBe(LabEqRatetableMember.databaseId)
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = reducer(undefined, action);

      expect(result).toBe(initialLabEqDbState);
    });
  });

});
