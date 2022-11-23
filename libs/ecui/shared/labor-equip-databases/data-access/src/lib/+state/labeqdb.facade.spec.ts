import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { LabEqDbsEffects } from './labeqdb.effects';
import { LabEqDbsFacade } from './labeqdb.facade';

import { LabEqDbsQuery } from './labeqdb.selectors';
import { LoadLabEqDbs, LabEqDbsLoaded, CreateLabEqDb, LabEqDbUpdate, LabEqDbDelete, RestoreLabEqDb, DuplicateLabEqDb, ClearLabEqDb, ClearLabEqDbUpdateError, ClearDeletedLabEqDb, ClearRestoredLabEqDb, LabEqDbHardDelete, ClearCreatedLabEqDb, ClearDuplicatedLabEqDb } from './labeqdb.actions';
import { LabEqDbsState, initialLabEqDbState, LabEqDbsReducer, LABEQDBS_FEATURE_KEY } from './labeqdb.reducer';
import { TwinePersistConfigService } from '@hcworkspace/ecui/twine-persist';
import { HttpClientModule } from '@angular/common/http';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { RouterTestingModule } from '@angular/router/testing';
import { LabEqDbService } from '../services/labeqdb.service';
import { LabEqDbDto, LabEqType } from '../models/dto/labeqdbdto';

interface TestSchema {
  labeqdb: LabEqDbsState;
}

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
describe('LabEqDbsFacade', () => {
  let facade: LabEqDbsFacade;
  let store: Store<TestSchema>;
  let createLabEqDb;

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

  //TODO: Implementation in progress - Remove skip (x)describe when it has ready
  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(LABEQDBS_FEATURE_KEY, LabEqDbsReducer, { initialState: initialLabEqDbState }),
          EffectsModule.forFeature([LabEqDbsEffects])
        ],
        providers: [LabEqDbsFacade, Store, LabEqDbService, { provide: LaborEquipDatabasesConfig, useValue: { laborEquipDatabasesURI: "http://localhost:49792/laborequipdatabases" } }]
      })
      class CustomFeatureModule { }

      @NgModule({
        imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule { }
      TestBed.configureTestingModule({ imports: [RootModule,RouterTestingModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(LabEqDbsFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async () => {
        let list = await readFirst(facade.allLabEqDbs$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        //facade.loadAllLabEqDbs();

        store.dispatch(new LabEqDbsLoaded([createLabEqDb('AAA'), createLabEqDb('BBB')]));

        list = await readFirst(facade.allLabEqDbs$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
    });

    /**
     * Use `LabEqDbsLoaded` to manually submit list for state management
     */
    it('allLabEqDbs$ should return the loaded list; and loaded flag == true', async () => {
        let list = await readFirst(facade.allLabEqDbs$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new LabEqDbsLoaded([createLabEqDb('AAA'), createLabEqDb('BBB')]));

        list = await readFirst(facade.allLabEqDbs$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
    });

    it('loadAllLabEqDbs should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.loadAllLabEqDbs(LabEqType.Labor);
        expect(dispatchSpy).toHaveBeenCalledWith(new LoadLabEqDbs(LabEqType.Labor));
    });

    it('createLabEqDb should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const LabEqDb = createLabEqDb('Product-AAA');
        facade.createLabEqDb(LabEqDb);
        expect(dispatchSpy).toHaveBeenCalledWith(new CreateLabEqDb(LabEqDb));
    });

    it('updateLabEqDb should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const unit = createLabEqDb('Product-AAA');
        const patch = new JsonPatch();
        facade.updateLabEqDb(unit, patch);
        expect(dispatchSpy).toHaveBeenCalledWith(new LabEqDbUpdate(unit, patch));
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
        expect(dispatchSpy).toHaveBeenCalledWith(new LabEqDbDelete('2'));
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

  });
});
