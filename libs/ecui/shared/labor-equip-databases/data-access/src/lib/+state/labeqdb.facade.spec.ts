import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { LabEqDbsEffects } from './labeqdb.effects';
import { LabEqDbsFacade } from './labeqdb.facade';

import { RestoreLabEqDb, DuplicateLabEqDb, ClearLabEqDb, ClearLabEqDbUpdateError, ClearDeletedLabEqDb, ClearRestoredLabEqDb, LabEqDbHardDelete, ClearCreatedLabEqDb, ClearDuplicatedLabEqDb } from './labeqdb.actions';
import { LabEqDbsState, initialLabEqDbState, reducer, LABEQDBS_FEATURE_KEY } from './labeqdb.reducer';
import { HttpClientModule } from '@angular/common/http';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { RouterTestingModule } from '@angular/router/testing';
import { LabEqDbDto, LabEqType } from '../models/dto/labeqdbdto';
import * as LabEqActions from './labeqdb.actions';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';
import { CrewMember, LabEqCrewDto } from '../models/dto/labeqcrewdto';
import { LabEqBlendedRateTableDto, RateTableBlend } from '../models/dto/labeqblendedratetabledto';
import { BaseRateColumn, LabEqRateTableDto, UserRateColumn } from '../models/dto/labeqratetabledto';
import { LabEqRateTableMemberDto, MemberBaseRate, MemberUserRate } from '../models/dto/labeqratetablememberdto';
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
  let createLabeqRatetable;``
  let createLabeqRatetableMembers;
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

  createLabeqRatetableMembers = (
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
      baseRates,
      userRates,
      isDeleted,
      lastModified
  });

  //TODO: Implementation in progress - Remove skip (x)describe when it has ready
  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(LABEQDBS_FEATURE_KEY, reducer, { initialState: initialLabEqDbState }),
          EffectsModule.forFeature([LabEqDbsEffects])
        ],
        providers: [LabEqDbsFacade, Store, 
          { provide: LaborEquipDatabasesConfig, useValue: { laborEquipDatabasesURI: "http://localhost:49792/laborequipdatabases" } },
          //{ provide: LaborEquipTradesConfig, useValue: { laborEquipTradesURI: "http://localhost:49792/laborequiptrades" } }
        ]
      })
      class CustomFeatureModule { }

      @NgModule({
        imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule { }
      TestBed.configureTestingModule({ imports: [RootModule, RouterTestingModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(LabEqDbsFacade);
    });

    /**
     * Use `LabEqDbsLoaded` to manually submit list for state management
     */
    it('allLabEqDbs$ should return the loaded list; and loaded flag == true', async () => {
      let list = await readFirst(facade.databases$);
      let isLoaded = await readFirst(facade.databasesLoaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      store.dispatch(LabEqActions.LabEqDbsLoaded({ payload: [createLabEqDb('AAA'), createLabEqDb('BBB')] }));

      list = await readFirst(facade.databases$);
      isLoaded = await readFirst(facade.databasesLoaded$);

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
      expect(storeStub.dispatch).toHaveBeenCalledWith(
        LabEqActions.CreateLabEqDb({ payload: LabEqDb })
      );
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

      facade.setSelectedDbId("db-id-1");
      expect(storeStub.dispatch).toHaveBeenCalledWith(
        LabEqActions.SelectedDbIdChanged({ id: "db-id-1" })
      );
    });

    describe("Trades",()=>{
      it('allTrades$ should return the loaded list; and loaded flag == true', async () => {
        let list = await readFirst(facade.allTrades$);
        let isLoaded = await readFirst(facade.tradesLoaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);
  
        store.dispatch(LabEqActions.TradesLoaded({ payload: [createLabeqTrade('trade1','DBID'), createLabeqTrade('trade2','DBID')] }));
  
        list = await readFirst(facade.allTrades$);
        isLoaded = await readFirst(facade.tradesLoaded$);
  
        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
      });
  
      it('loadAllTrades should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');
        const databaseId = "DBID";
        facade.loadAllTrades(databaseId);
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LoadTrades({payload: databaseId}));
      });
  
      it('createTrade should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        storeStub.dispatch = jasmine.createSpy('dispatch');
  
        const LabEqTrade = createLabeqTrade('Trade1','DBID');
        facade.createTrade(LabEqTrade);
        expect(storeStub.dispatch).toHaveBeenCalledWith(
          LabEqActions.CreateTrade({ payload: LabEqTrade })
        );
      });
  
      it('updateTrade should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');
  
        const LabEqTrade = createLabeqTrade('Trade1','DBID');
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

    describe("Ratetables", () => {
      it('allRatetables$ should return the loaded list; and loaded flag == true', async () => {
        let list = await readFirst(facade.allRatetables$);
        let isLoaded = await readFirst(facade.ratetablesLoaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(LabEqActions.RatetablesLoaded({ payload: [createLabeqRatetable('ratetable1', 'DBID'), createLabeqCrew('ratetable2', 'DBID')] }));

        list = await readFirst(facade.allRatetables$);
        isLoaded = await readFirst(facade.ratetablesLoaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
      });

      it('loadAllRatetables should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');
        const databaseId = "DBID";
        facade.loadAllRatetables(databaseId);
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LoadRatetables({ payload: databaseId }));
      });

      it('createRatetable should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        storeStub.dispatch = jasmine.createSpy('dispatch');

        const LabEqRatetable= createLabeqRatetable('Ratetable', 'DBID');
        facade.createRatetable(LabEqRatetable);
        expect(storeStub.dispatch).toHaveBeenCalledWith(
          LabEqActions.CreateRatetable({ payload: LabEqRatetable })
        );
      });

      it('updateRatetable should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const LabEqRatetable = createLabeqRatetable('Trade1', 'DBID');
        facade.updateRatetable(LabEqRatetable);
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.RatetableUpdate({ payload: LabEqRatetable }));
      });

      it('deleteRatetable should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.deleteRatetableById('ID');
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.RatetableDelete({ id: 'ID' }));
      });

    });

    describe("Crews", () => {
      it('allCrews$ should return the loaded list; and loaded flag == true', async () => {
        let list = await readFirst(facade.allCrews$);
        let isLoaded = await readFirst(facade.crewsLoaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(LabEqActions.CrewsLoaded({ payload: [createLabeqCrew('crew1', 'DBID'), createLabeqCrew('crew2', 'DBID')] }));

        list = await readFirst(facade.allCrews$);
        isLoaded = await readFirst(facade.crewsLoaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
      });

      it('loadAllCrews should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');
        const databaseId = "DBID";
        facade.loadAllCrews(databaseId);
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LoadCrews({ payload: databaseId }));
      });

      it('createCrew should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        storeStub.dispatch = jasmine.createSpy('dispatch');

        const LabEqCrew = createLabeqCrew('Crew', 'DBID');
        facade.createCrew(LabEqCrew);
        expect(storeStub.dispatch).toHaveBeenCalledWith(
          LabEqActions.CreateCrew({ payload: LabEqCrew })
        );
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

    describe("BlendedRateTable", () => {
      it('BlendedRateTable$ should return the loaded list; and loaded flag == true', async () => {
        let list = await readFirst(facade.blendedRateTable$);
        let isLoaded = await readFirst(facade.blendedRateTableLoaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(LabEqActions.BlendedRateTableLoaded({ payload: [createBlendedRateTable('crew1', 'DBID'), createBlendedRateTable('crew2', 'DBID')] }));

        list = await readFirst(facade.blendedRateTable$);
        isLoaded = await readFirst(facade.blendedRateTableLoaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
      });

      it('BlendedRateTable should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');
        const databaseId = "DBID";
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

    describe("RatetableMembers", () => {
      it('allRatetableMembers$ should return the loaded list; and loaded flag == true', async () => {
        let list = await readFirst(facade.allRatetableMembers$);
        let isLoaded = await readFirst(facade.ratetableMembersLoaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);
        let dtos = [createLabeqRatetableMembers('ratetable1', 'DBID'), createLabeqRatetableMembers('ratetable2', 'DBID')];
        store.dispatch(LabEqActions.RatetableMembersLoaded({ payload: dtos }));
        list = await readFirst(facade.allRatetableMembers$);
        isLoaded = await readFirst(facade.ratetableMembersLoaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
      });

      it('loadAllRatetableMembers should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');
        const databaseId = "DBID";
        facade.loadAllRatetableMembers(databaseId);
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.LoadRatetableMembers({ payload: databaseId }));
      });

      it('createRatetableMember should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        storeStub.dispatch = jasmine.createSpy('dispatch');

        const LabEqRatetable= createLabeqRatetableMembers('Ratetable', 'DBID');
        facade.createRatetableMembers(LabEqRatetable);
        expect(storeStub.dispatch).toHaveBeenCalledWith(
          LabEqActions.CreateRatetableMembers({ payload: LabEqRatetable })
        );
      });

      it('updateRatetableMember should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const LabEqRatetable = createLabeqRatetableMembers('Trade1', 'DBID');
        facade.updateRatetableMembers(LabEqRatetable);
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.RatetableMembersUpdate({ payload: LabEqRatetable }));
      });

      it('deleteRatetableMember should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.deleteRatetableMemberById(['ID']);
        expect(dispatchSpy).toHaveBeenCalledWith(LabEqActions.RatetableMembersDelete({ ids: ['ID'] }));
      });

    });
  });
});
