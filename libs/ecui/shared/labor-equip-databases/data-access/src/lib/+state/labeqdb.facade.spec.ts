import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { LabEqDbsEffects } from './labeqdb.effects';
import { LabEqDbsFacade } from './labeqdb.facade';
import { LabEqDbsFacadeStub } from './labeqdb.facade.stub';

import {
  RestoreLabEqDb,
  DuplicateLabEqDb,
  ClearLabEqDb,
  ClearLabEqDbUpdateError,
  ClearDeletedLabEqDb,
  ClearRestoredLabEqDb,
  LabEqDbHardDelete,
  ClearCreatedLabEqDb,
  ClearDuplicatedLabEqDb,
} from './labeqdb.actions';
import { LabEqDbsState, initialLabEqDbState, reducer, LABEQDBS_FEATURE_KEY } from './labeqdb.reducer';
import { HttpClientModule } from '@angular/common/http';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { RouterTestingModule } from '@angular/router/testing';
import { LabEqDbDto, LabEqType } from '../models/dto/labeqdbdto';
import * as LabEqActions from './labeqdb.actions';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';
import { CrewMember, LabEqCrewDto } from '../models/dto/labeqcrewdto';
import { LabEqBlendedRateTableDto, RateTableBlend } from '../models/dto/labeqblendedratetabledto';
import {
  BaseRateColumn,
  LabEqRateTableDto,
  LabEqUserRateColumnType,
  UserRateColumn,
} from '../models/dto/labeqratetabledto';
import { LabEqRateTableMemberDto, MemberBaseRate, MemberUserRate } from '../models/dto/labeqratetablememberdto';
import { forkJoin } from 'rxjs';
//import { LaborEquipTradesConfig } from '../config/labor-equip-trades.config';

interface TestSchema {
  labeqdb: LabEqDbsState;
}

describe('LabEqDbsFacade', () => {
  let facade: LabEqDbsFacade;
  let store: Store<TestSchema>;
  let createLabEqDb;
  let createLabeqTrade;
  let createLabeqCrew;
  let createBlendedRateTable;
  let createLabEqRateTable;
  let createLabEqRateTableMember;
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
  });
  createLabeqTrade = (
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
  createLabEqRateTable = (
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

  createBlendedRateTable = (
    id: string,
    databaseId: string,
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

  createLabEqRateTableMember = (
    id: string,
    databaseId: string,
    rateTableId: string = '34',
    tradeId: string = '12',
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

  //TODO: Implementation in progress - Remove skip (x)describe when it has ready
  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(LABEQDBS_FEATURE_KEY, reducer, { initialState: initialLabEqDbState }),
          EffectsModule.forFeature([LabEqDbsEffects]),
        ],
        providers: [
          LabEqDbsFacade,
          Store,
          {
            provide: LaborEquipDatabasesConfig,
            useValue: { laborEquipDatabasesURI: 'http://localhost:49792/laborequipdatabases' },
          },
          //{ provide: LaborEquipTradesConfig, useValue: { laborEquipTradesURI: "http://localhost:49792/laborequiptrades" } }
        ],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [HttpClientModule, StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule, RouterTestingModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(LabEqDbsFacade);
    });

    /**
     * Use `LabEqDbsLoaded` to manually submit list for state management
     */
    it('allLabEqDbs$ should return the loaded list; and loaded flag == true', async () => {
      let list = await firstValueFrom(facade.databases$);
      let isLoaded = await firstValueFrom(facade.databasesLoaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      store.dispatch(LabEqActions.LabEqDbsLoaded({ payload: [createLabEqDb('AAA'), createLabEqDb('BBB')] }));

      list = await firstValueFrom(facade.databases$);
      isLoaded = await firstValueFrom(facade.databasesLoaded$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
    });

    it('loadAllLabEqDbs should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      facade.loadAllLabEqDbs();
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LoadLabEqDbs());
    });

    it('createLabEqDb should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      storeStub.dispatch = jasmine.createSpy('dispatch');

      const LabEqDb = createLabEqDb('Product-AAA');
      facade.createLabEqDb(LabEqDb);
      expect(storeStub.dispatch).toHaveBeenCalledWith(LabEqActions.CreateLabEqDb({ payload: LabEqDb }));
    });

    it('updateLabEqDb should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      const LabEqDb = createLabEqDb('Product-AAA');
      facade.updateLabEqDb(LabEqDb);
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LabEqDbUpdate({ payload: LabEqDb }));
    });

    it('duplicateLabEqDb should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      const unit = createLabEqDb('Product-AAA');
      facade.duplicateLabEqDb(unit);
      expect(dispatchSpy).toHaveBeenCalledWith(new DuplicateLabEqDb(unit));
    });

    it('deleteLabEqDb should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      facade.deleteLabEqDb('2');
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LabEqDbDelete({ id: '2' }));
    });

    it('harddeleteLabEqDb should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      facade.hardDeleteLabEqDb('2');
      expect(dispatchSpy).toHaveBeenCalledWith(new LabEqDbHardDelete('2'));
    });

    it('restoreLabEqDb should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      facade.restoreLabEqDb('2');
      expect(dispatchSpy).toHaveBeenCalledWith(new RestoreLabEqDb('2'));
    });

    it('clearLabEqDbs should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      facade.clearLabEqDb();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearLabEqDb());
    });

    it('clearCreatedLabEqDbs should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      facade.clearCreatedLabEqDb();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearCreatedLabEqDb());
    });

    it('clearDuplicatedLabEqDbs should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      facade.clearDuplicatedLabEqDb();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearDuplicatedLabEqDb());
    });

    it('clearLabEqDbsError should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      facade.clearLabEqDbUpdateError();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearLabEqDbUpdateError());
    });

    it('clearDeletedLabEqDb should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      facade.clearDeletedLabEqDb();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearDeletedLabEqDb());
    });

    it('clearRestoredLabEqDb should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      facade.clearRestoredLabEqDb();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearRestoredLabEqDb());
    });

    it('setSelectedDbId should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      storeStub.dispatch = jasmine.createSpy('dispatch');

      facade.setSelectedDbId('db-id-1');
      expect(storeStub.dispatch).toHaveBeenCalledWith(LabEqActions.SelectedDbIdChanged({ id: 'db-id-1' }));
    });

    it('should LabEqDbsFacadeStub', () => {
      const stub = new LabEqDbsFacadeStub();

      forkJoin([
        stub.selectedDbId$,
        stub.selectedRateTableId$,
        stub.allDatabases$,
        stub.allTrades$,
        stub.allRateTables$,
        stub.allRateTableMembers$,
        stub.selectedDbId$,
        stub.allBlendedRateTables$,
        stub.databasesLoaded$,
        stub.tradesLoaded$,
        stub.crewsLoaded$,
        stub.rateTablesLoaded$,
        stub.rateTableMembersLoaded$,
        stub.blendedRateTablesLoaded$,
        stub.tradesError$,
        stub.databaseError$,
        stub.crewsError$,
        stub.rateTableError$,
        stub.rateTableMemberError$,
        stub.blendedRateTableError$,
        stub.getUpdatedRateTable$,
      ]).subscribe((reult) => {});

      stub.loadAllLabEqDbs();
      stub.loadAllLabEqTrades();
      stub.loadAllCrews();
      stub.loadAllRateTables();
      stub.loadAllRateTableMembers('1');
      stub.loadAllBlendedRateTables();
      stub.setSelectedDbId('1');
      stub.setSelectedRateTableId('1');
      stub.loadAllLabEqDbs();

      stub.createLabEqDb(undefined);
      stub.updateLabEqDb(undefined);
      stub.deleteLabEqDb('1');

      stub.createTrade(undefined);
      stub.updateTrade(undefined);
      stub.deleteTrade('1');
      stub.createCrew(undefined);
      stub.updateCrew(undefined);
      stub.deleteCrewById('1');
      stub.createBlendedRateTable(undefined);
      stub.updateBlendedRateTable(undefined);
      stub.deleteBlendedRateTableById();
      stub.createRateTable(undefined);
      stub.updateRateTable(undefined);
      stub.updateRateTableMember(undefined);
      stub.deleteRateTableById('1');

      stub.addBaseRate('1', undefined);
      stub.removeBaseRate('1', undefined);
      stub.addUserRate('1', undefined);
      stub.removeUserRate('1', undefined);

      expect(stub).toBeDefined();
    });

    describe('Trades', () => {
      it('allTrades$ should return the loaded list; and loaded flag == true', async () => {
        let list = await firstValueFrom(facade.allTrades$);
        let isLoaded = await firstValueFrom(facade.tradesLoaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(
          LabEqActions.TradesLoaded({
            payload: [createLabeqTrade('trade1', 'DBID'), createLabeqTrade('trade2', 'DBID')],
          })
        );

        list = await firstValueFrom(facade.allTrades$);
        isLoaded = await firstValueFrom(facade.tradesLoaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
      });

      it('loadAllTrades should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');
        const databaseId = 'DBID';
        facade.loadAllTrades(databaseId);
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LoadTrades({ payload: databaseId }));
      });

      it('createTrade should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        storeStub.dispatch = jasmine.createSpy('dispatch');

        const LabEqTrade = createLabeqTrade('Trade1', 'DBID');
        facade.createTrade(LabEqTrade);
        expect(storeStub.dispatch).toHaveBeenCalledWith(LabEqActions.CreateTrade({ payload: LabEqTrade }));
      });

      it('updateTrade should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const LabEqTrade = createLabeqTrade('Trade1', 'DBID');
        const patch = new JsonPatch();
        facade.updateTrade(LabEqTrade);
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.TradeUpdate({ payload: LabEqTrade }));
      });

      it('deleteTrade should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.deleteTrade('ID');
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.TradeDelete({ id: 'ID' }));
      });
    });

    describe('Ratetables', () => {
      it('allRatetables$ should return the loaded list; and loaded flag == true', async () => {
        let list = await firstValueFrom(facade.allRateTables$);
        let isLoaded = await firstValueFrom(facade.rateTablesLoaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(
          LabEqActions.RateTablesLoaded({
            payload: [createLabEqRateTable('ratetable1', 'DBID'), createLabeqCrew('ratetable2', 'DBID')],
          })
        );

        list = await firstValueFrom(facade.allRateTables$);
        isLoaded = await firstValueFrom(facade.rateTablesLoaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
      });

      it('loadAllRateTables should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');
        const databaseId = 'DBID';
        facade.loadAllRateTables(databaseId);
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LoadRateTables({ payload: databaseId }));
      });

      it('createRatetable should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        storeStub.dispatch = jasmine.createSpy('dispatch');

        const LabEqRatetable = createLabEqRateTable('Ratetable', 'DBID');
        facade.createRateTable(LabEqRatetable);
        expect(storeStub.dispatch).toHaveBeenCalledWith(LabEqActions.CreateRateTable({ payload: LabEqRatetable }));
      });

      it('updateRatetable should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const LabEqRatetable = createLabEqRateTable('Trade1', 'DBID');
        facade.updateRateTable(LabEqRatetable);
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.RateTableUpdate({ payload: LabEqRatetable }));
      });

      it('deleteRatetable should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.deleteRateTableById('ID');
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.RateTableDelete({ id: 'ID' }));
      });
    });

    describe('Crews', () => {
      it('allCrews$ should return the loaded list; and loaded flag == true', async () => {
        let list = await firstValueFrom(facade.allCrews$);
        let isLoaded = await firstValueFrom(facade.crewsLoaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(
          LabEqActions.CrewsLoaded({ payload: [createLabeqCrew('crew1', 'DBID'), createLabeqCrew('crew2', 'DBID')] })
        );

        list = await firstValueFrom(facade.allCrews$);
        isLoaded = await firstValueFrom(facade.crewsLoaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
      });

      it('loadAllCrews should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');
        const databaseId = 'DBID';
        facade.loadAllCrews(databaseId);
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LoadCrews({ payload: databaseId }));
      });

      it('createCrew should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        storeStub.dispatch = jasmine.createSpy('dispatch');

        const LabEqCrew = createLabeqCrew('Crew', 'DBID');
        facade.createCrew(LabEqCrew);
        expect(storeStub.dispatch).toHaveBeenCalledWith(LabEqActions.CreateCrew({ payload: LabEqCrew }));
      });

      it('updateCrew should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const LabEqCrew = createLabeqCrew('Trade1', 'DBID');
        facade.updateCrew(LabEqCrew);
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.CrewUpdate({ payload: LabEqCrew }));
      });

      it('deleteCrew should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.deleteCrewById('ID');
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.CrewDelete({ id: 'ID' }));
      });
    });

    describe('BlendedRateTable', () => {
      it('BlendedRateTable$ should return the loaded list; and loaded flag == true', async () => {
        let list = await firstValueFrom(facade.allBlendedRateTables$);
        let isLoaded = await firstValueFrom(facade.blendedRateTablesLoaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(
          LabEqActions.BlendedRateTablesLoaded({
            payload: [createBlendedRateTable('crew1', 'DBID'), createBlendedRateTable('crew2', 'DBID')],
          })
        );

        list = await firstValueFrom(facade.allBlendedRateTables$);
        isLoaded = await firstValueFrom(facade.blendedRateTablesLoaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
      });

      it('BlendedRateTable should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');
        const databaseId = 'DBID';
        facade.loadBlendedRateTable(databaseId);
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LoadBlendedRateTable({ payload: databaseId }));
      });

      it('createloadBlendedRateTable should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        storeStub.dispatch = jasmine.createSpy('dispatch');

        const blendedRateTable = createBlendedRateTable('BlendedRateTable 1', 'DBID');
        facade.createBlendedRateTable(blendedRateTable);
        expect(storeStub.dispatch).toHaveBeenCalledWith(
          LabEqActions.CreateBlendedRateTable({ payload: blendedRateTable })
        );
      });

      it('updateBlendedRateTable should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const blendedRateTable = createBlendedRateTable('BlendedRateTable 1', 'DBID');
        facade.updateBlendedRateTable(blendedRateTable);
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.BlendedRateTableUpdate({ payload: blendedRateTable }));
      });

      it('deleteBlendedRateTable should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.deleteBlendedRateTableById('ID');
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.BlendedRateTableDelete({ id: 'ID' }));
      });
    });

    describe('RateTableMembers', () => {
      it('allRateTableMembers$ should return the loaded list; and loaded flag == true', async () => {
        let list = await firstValueFrom(facade.allRateTableMembers$);
        let isLoaded = await firstValueFrom(facade.rateTableMembersLoaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);
        let dtos = [createLabEqRateTableMember('rateTable1', 'DBID'), createLabEqRateTableMember('rateTable2', 'DBID')];
        store.dispatch(LabEqActions.RateTableMembersLoaded({ payload: dtos }));
        list = await firstValueFrom(facade.allRateTableMembers$);
        isLoaded = await firstValueFrom(facade.rateTableMembersLoaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
      });

      it('loadAllRateTableMembers should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');
        const databaseId = 'DBID';
        facade.loadAllRateTableMembers(databaseId);
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LoadRateTableMembers({ payload: databaseId }));
      });

      it('createRateTableMember should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        storeStub.dispatch = jasmine.createSpy('dispatch');

        const LabEqRateTable = createLabEqRateTableMember('RateTable', 'DBID');
        facade.createRateTableMembers(LabEqRateTable);
        expect(storeStub.dispatch).toHaveBeenCalledWith(
          LabEqActions.CreateRateTableMember({ payload: LabEqRateTable })
        );
      });

      it('updateRateTableMember should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const LabEqRateTable = createLabEqRateTableMember('Trade1', 'DBID');
        facade.updateRateTableMember(LabEqRateTable);
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.RateTableMemberUpdate({ payload: LabEqRateTable }));
      });

      it('deleteRateTableMember should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.deleteRateTableMembersById(['ID']);
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.RateTableMembersDelete({ ids: ['ID'] }));
      });
    });

    it('addBaseRate should dispatch BaseRateColumnAdd action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const rateTableId = 'rt-1';
      const baseRateColumn = new BaseRateColumn();
      baseRateColumn.id = 'br-1';
      baseRateColumn.name = 'br-name';

      facade.addBaseRate(rateTableId, baseRateColumn);

      expect(dispatchSpy).toHaveBeenCalledWith(
        LabEqActions.BaseRateColumnAdd({ rateTableId, payload: baseRateColumn })
      );
    });

    it('removeBaseRate should dispatch BaseRateColumnRemove action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const rateTableId = 'rt-1';
      const baseRateColumn = new BaseRateColumn();
      baseRateColumn.id = 'br-1';
      baseRateColumn.name = 'br-name';

      facade.removeBaseRate(rateTableId, baseRateColumn);

      expect(dispatchSpy).toHaveBeenCalledWith(
        LabEqActions.BaseRateColumnRemove({ rateTableId, payload: baseRateColumn })
      );
    });

    it('addUserRate should dispatch UserRateColumnAdd action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const rateTableId = 'rt-1';
      const userRateColumn = new UserRateColumn();
      userRateColumn.id = 'br-1';
      userRateColumn.name = 'br-name';
      userRateColumn.valueType = LabEqUserRateColumnType.Percent;
      userRateColumn.sumTo = [];
      userRateColumn.applyTo = '';

      facade.addUserRate(rateTableId, userRateColumn);

      expect(dispatchSpy).toHaveBeenCalledWith(
        LabEqActions.UserRateColumnAdd({ rateTableId, payload: userRateColumn })
      );
    });

    it('removeUserRate should dispatch UserRateColumnRemove action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const rateTableId = 'rt-1';
      const userRateColumn = new UserRateColumn();
      userRateColumn.id = 'br-1';
      userRateColumn.name = 'br-name';
      userRateColumn.valueType = LabEqUserRateColumnType.Percent;
      userRateColumn.sumTo = [];
      userRateColumn.applyTo = '';

      facade.removeUserRate(rateTableId, userRateColumn);

      expect(dispatchSpy).toHaveBeenCalledWith(
        LabEqActions.UserRateColumnRemove({ rateTableId, payload: userRateColumn })
      );
    });
  });
});
