import { LabEqDbsState, initialLabEqDbState, reducer } from './labeqdb.reducer';
import { LabEqDbDto, LabEqType } from '../models/dto/labeqdbdto';
import * as LabEqActions from './labeqdb.actions';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';
import { CrewMember, LabEqCrewDto } from '../models/dto/labeqcrewdto';

describe('LabEqDbs Reducer', () => {
  let createLabEqDb;
  let createLabEqTrade;
  let createLabeqCrew;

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
      const action = LabEqActions.LoadLabEqCrews({payload:"DBID"});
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
      const action = LabEqActions.LabEqCrewLoadError({ error: "load error" });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.crewLoaded).toBe(false);
      expect(result.crewList.length).toBe(0);
      expect(result.errorOnCrewLoad).toEqual("load error");
    });

    it('should return set the list of known crews', () => {
      const LabEqCrews = [createLabeqCrew('CREWID 1','DBID'), createLabeqCrew('CREWID 1','DBID')];
      const action = LabEqActions.LabEqCrewLoaded({ payload: LabEqCrews });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.crewLoaded).toBe(true);
      expect(result.crewList.length).toBe(2);
    });

    it('should create Crew', () => {
      const LabEqCrew = createLabeqCrew('CREWID 1','DBID');
      const action = LabEqActions.LabEqCrewCreated({ payload: LabEqCrew });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.crewList.length).toBe(1);
      expect(result.createdCrew.id).toBe(LabEqCrew.id);
      expect(result.createdCrewId).toBe(LabEqCrew.id);
    });

    it('should delete Crew', () => {
      const LabEqCrews = [createLabeqCrew('CREWID 1','DBID')];
      const state = { crewList: LabEqCrews };
      const deleteId = LabEqCrews[0].id;
      const result: LabEqDbsState = reducer(<any>state, LabEqActions.LabEqCrewDeleted({ id: deleteId }));
      expect(result.crewList.length).toBe(0);
    });

    it('should update Crew', () => {
      const LabEqCrews = [createLabeqCrew('CREWID 1','DBID')];
      const state = { crewList: LabEqCrews };
      const LabEqCrew = LabEqCrews[0];
      LabEqCrew.name = 'UPDATEd-CREW-ID';
      const action = LabEqActions.LabEqCrewUpdated({ payload: LabEqCrew });
      const result: LabEqDbsState = reducer(<any>state, action);
      expect(result.crewList[0].name).toBe(LabEqCrew.name)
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
