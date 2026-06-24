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
import { initialLabEqDbState, reducer, LABEQDBS_FEATURE_KEY } from './labeqdb.reducer';
import { LabEqDbsState } from './lab-eq-dbs-state.interface';
import { HttpClientModule } from '@angular/common/http';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { RouterTestingModule } from '@angular/router/testing';
import { LabEqDbDto, LabEqType } from '../models/dto/lab-eq-db-dto';
import * as LabEqActions from './labeqdb.actions';
import { LabEqTradeDto } from '../models/dto/lab-eq-trade-dto';
import { CrewMember, LabEqCrewDto } from '../models/dto/labeqcrewdto';
import { LabEqBlendedRateTableDto } from '../models/dto/lab-eq-blended-rate-table-dto';
import { RateTableBlend } from '../models/dto/rate-table-blend';
import { BaseRateColumn } from '../models/dto/base-rate-column';
import { LabEqRateTableDto } from '../models/dto/lab-eq-rate-table-dto';
import { LabEqUserRateColumnType, UserRateColumn } from '../models/dto/user-rate-column';
import { LabEqRateTableMemberDto } from '../models/dto/lab-eq-rate-table-member-dto';
import { MemberBaseRate } from '../models/dto/member-base-rate';
import { MemberUserRate } from '../models/dto/member-user-rate';
import { forkJoin } from 'rxjs';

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

  beforeEach(() => {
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
  });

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

  describe('databases$', () => {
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
  });

  describe('loadAllLabEqDbs', () => {
    it('loadAllLabEqDbs should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.loadAllLabEqDbs();
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LoadLabEqDbs());
    });
  });

  describe('createLabEqDb', () => {
    it('createLabEqDb should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      storeStub.dispatch = jest.fn();

      const LabEqDb = createLabEqDb('Product-AAA');
      facade.createLabEqDb(LabEqDb);
      expect(storeStub.dispatch).toHaveBeenCalledWith(LabEqActions.CreateLabEqDb({ payload: LabEqDb }));
    });
  });

  describe('updateLabEqDb', () => {
    it('updateLabEqDb should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const LabEqDb = createLabEqDb('Product-AAA');
      facade.updateLabEqDb(LabEqDb);
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LabEqDbUpdate({ payload: LabEqDb }));
    });
  });

  describe('duplicateLabEqDb', () => {
    it('duplicateLabEqDb should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const unit = createLabEqDb('Product-AAA');
      facade.duplicateLabEqDb(unit);
      expect(dispatchSpy).toHaveBeenCalledWith(new DuplicateLabEqDb(unit));
    });
  });

  describe('deleteLabEqDb', () => {
    it('deleteLabEqDb should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.deleteLabEqDb('2');
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LabEqDbDelete({ id: '2' }));
    });
  });

  describe('hardDeleteLabEqDb', () => {
    it('harddeleteLabEqDb should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.hardDeleteLabEqDb('2');
      expect(dispatchSpy).toHaveBeenCalledWith(new LabEqDbHardDelete('2'));
    });
  });

  describe('restoreLabEqDb', () => {
    it('restoreLabEqDb should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.restoreLabEqDb('2');
      expect(dispatchSpy).toHaveBeenCalledWith(new RestoreLabEqDb('2'));
    });
  });

  describe('clearLabEqDbUpdateError', () => {
    it('clearLabEqDbsError should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.clearLabEqDbUpdateError();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearLabEqDbUpdateError());
    });
  });

  describe('clearDeletedLabEqDb', () => {
    it('clearDeletedLabEqDb should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.clearDeletedLabEqDb();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearDeletedLabEqDb());
    });
  });

  describe('clearRestoredLabEqDb', () => {
    it('clearRestoredLabEqDb should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.clearRestoredLabEqDb();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearRestoredLabEqDb());
    });
  });

  describe('clearLabEqDb', () => {
    it('clearLabEqDbs should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.clearLabEqDb();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearLabEqDb());
    });
  });

  describe('clearDuplicatedLabEqDb', () => {
    it('clearDuplicatedLabEqDbs should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.clearDuplicatedLabEqDb();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearDuplicatedLabEqDb());
    });
  });

  describe('clearCreatedLabEqDb', () => {
    it('clearCreatedLabEqDbs should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.clearCreatedLabEqDb();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearCreatedLabEqDb());
    });
  });

  describe('setSelectedDbId', () => {
    it('setSelectedDbId should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      storeStub.dispatch = jest.fn();

      facade.setSelectedDbId('db-id-1');
      expect(storeStub.dispatch).toHaveBeenCalledWith(LabEqActions.SelectedDbIdChanged({ id: 'db-id-1' }));
    });
  });

  describe('allTrades$', () => {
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
  });

  describe('loadAllTrades', () => {
    it('loadAllTrades should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
      const databaseId = 'DBID';
      facade.loadAllTrades(databaseId);
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LoadTrades({ payload: databaseId }));
    });
  });

  describe('createTrade', () => {
    it('createTrade should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      storeStub.dispatch = jest.fn();

      const LabEqTrade = createLabeqTrade('Trade1', 'DBID');
      facade.createTrade(LabEqTrade);
      expect(storeStub.dispatch).toHaveBeenCalledWith(LabEqActions.CreateTrade({ payload: LabEqTrade }));
    });
  });

  describe('updateTrade', () => {
    it('updateTrade should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const LabEqTrade = createLabeqTrade('Trade1', 'DBID');
      const patch = new JsonPatch();
      facade.updateTrade(LabEqTrade);
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.TradeUpdate({ payload: LabEqTrade }));
    });
  });

  describe('deleteTrade', () => {
    it('deleteTrade should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.deleteTrade('ID');
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.TradeDelete({ id: 'ID' }));
    });
  });

  describe('allRateTables$', () => {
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
  });

  describe('loadAllRateTables', () => {
    it('loadAllRateTables should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
      const databaseId = 'DBID';
      facade.loadAllRateTables(databaseId);
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LoadRateTables({ payload: databaseId }));
    });
  });

  describe('createRateTable', () => {
    it('createRatetable should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      storeStub.dispatch = jest.fn();

      const LabEqRatetable = createLabEqRateTable('Ratetable', 'DBID');
      facade.createRateTable(LabEqRatetable);
      expect(storeStub.dispatch).toHaveBeenCalledWith(LabEqActions.CreateRateTable({ payload: LabEqRatetable }));
    });
  });

  describe('updateRateTable', () => {
    it('updateRatetable should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const LabEqRatetable = createLabEqRateTable('Trade1', 'DBID');
      facade.updateRateTable(LabEqRatetable);
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.RateTableUpdate({ payload: LabEqRatetable }));
    });
  });

  describe('deleteRateTableById', () => {
    it('deleteRatetable should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.deleteRateTableById('ID');
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.RateTableDelete({ id: 'ID' }));
    });
  });

  describe('allCrews$', () => {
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
  });

  describe('loadAllCrews', () => {
    it('loadAllCrews should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
      const databaseId = 'DBID';
      facade.loadAllCrews(databaseId);
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LoadCrews({ payload: databaseId }));
    });
  });

  describe('createCrew', () => {
    it('createCrew should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      storeStub.dispatch = jest.fn();

      const LabEqCrew = createLabeqCrew('Crew', 'DBID');
      facade.createCrew(LabEqCrew);
      expect(storeStub.dispatch).toHaveBeenCalledWith(LabEqActions.CreateCrew({ payload: LabEqCrew }));
    });
  });

  describe('updateCrew', () => {
    it('updateCrew should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const LabEqCrew = createLabeqCrew('Trade1', 'DBID');
      facade.updateCrew(LabEqCrew);
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.CrewUpdate({ payload: LabEqCrew }));
    });
  });

  describe('deleteCrewById', () => {
    it('deleteCrew should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.deleteCrewById('ID');
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.CrewDelete({ id: 'ID' }));
    });
  });

  describe('allBlendedRateTables$', () => {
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
  });

  describe('loadBlendedRateTable', () => {
    it('BlendedRateTable should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
      const databaseId = 'DBID';
      facade.loadBlendedRateTable(databaseId);
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LoadBlendedRateTable({ payload: databaseId }));
    });
  });

  describe('createBlendedRateTable', () => {
    it('createloadBlendedRateTable should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      storeStub.dispatch = jest.fn();

      const blendedRateTable = createBlendedRateTable('BlendedRateTable 1', 'DBID');
      facade.createBlendedRateTable(blendedRateTable);
      expect(storeStub.dispatch).toHaveBeenCalledWith(
        LabEqActions.CreateBlendedRateTable({ payload: blendedRateTable })
      );
    });
  });

  describe('updateBlendedRateTable', () => {
    it('updateBlendedRateTable should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const blendedRateTable = createBlendedRateTable('BlendedRateTable 1', 'DBID');
      facade.updateBlendedRateTable(blendedRateTable);
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.BlendedRateTableUpdate({ payload: blendedRateTable }));
    });
  });

  describe('deleteBlendedRateTableById', () => {
    it('deleteBlendedRateTable should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.deleteBlendedRateTableById('ID');
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.BlendedRateTableDelete({ id: 'ID' }));
    });
  });

  describe('allRateTableMembers$', () => {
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
  });

  describe('loadAllRateTableMembers', () => {
    it('loadAllRateTableMembers should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
      const databaseId = 'DBID';
      facade.loadAllRateTableMembers(databaseId);
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LoadRateTableMembers({ payload: databaseId }));
    });
  });

  describe('createRateTableMembers', () => {
    it('createRateTableMember should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      storeStub.dispatch = jest.fn();

      const LabEqRateTable = createLabEqRateTableMember('RateTable', 'DBID');
      facade.createRateTableMembers(LabEqRateTable);
      expect(storeStub.dispatch).toHaveBeenCalledWith(
        LabEqActions.CreateRateTableMember({ payload: LabEqRateTable })
      );
    });
  });

  describe('updateRateTableMember', () => {
    it('updateRateTableMember should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const LabEqRateTable = createLabEqRateTableMember('Trade1', 'DBID');
      facade.updateRateTableMember(LabEqRateTable);
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.RateTableMemberUpdate({ payload: LabEqRateTable }));
    });
  });

  describe('deleteRateTableMembersById', () => {
    it('deleteRateTableMember should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.deleteRateTableMembersById(['ID']);
      expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.RateTableMembersDelete({ ids: ['ID'] }));
    });
  });

  describe('addBaseRate', () => {
    it('addBaseRate should dispatch BaseRateColumnAdd action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
      const rateTableId = 'rt-1';
      const baseRateColumn = new BaseRateColumn();
      baseRateColumn.id = 'br-1';
      baseRateColumn.name = 'br-name';

      facade.addBaseRate(rateTableId, baseRateColumn);

      expect(dispatchSpy).toHaveBeenCalledWith(
        LabEqActions.BaseRateColumnAdd({ rateTableId, payload: baseRateColumn })
      );
    });
  });

  describe('removeBaseRate', () => {
    it('removeBaseRate should dispatch BaseRateColumnRemove action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
      const rateTableId = 'rt-1';
      const baseRateColumn = new BaseRateColumn();
      baseRateColumn.id = 'br-1';
      baseRateColumn.name = 'br-name';

      facade.removeBaseRate(rateTableId, baseRateColumn);

      expect(dispatchSpy).toHaveBeenCalledWith(
        LabEqActions.BaseRateColumnRemove({ rateTableId, payload: baseRateColumn })
      );
    });
  });

  describe('addUserRate', () => {
    it('addUserRate should dispatch UserRateColumnAdd action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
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
  });

  describe('removeUserRate', () => {
    it('removeUserRate should dispatch UserRateColumnRemove action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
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

  describe('general', () => {
    it('should LabEqDbsFacadeStub', () => { // COVERAGE_ONLY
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
  });
});
