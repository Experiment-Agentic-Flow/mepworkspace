import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { NxModule } from '@nrwl/angular';

import { SystemwbsesEffects } from './systemwbses.effects';
import { SystemwbsesFacade } from './systemwbses.facade';
import { of } from 'rxjs';

import { SystemwbsesState, initialSystemWbsesState, systemwbsesReducer } from './systemwbses.reducer';
import {
  WbsDto,
  WorkBreakdownStructuresConfig,
  WbsTypeDto,
  WbsTypeClients
} from '@hcworkspace/ecui/work-breakdown-structures/data-access';
import {
  LoadSystemwbses,
  ClearSelectedWbsTypes,
  ClearWbsTypeError,
  ClearDeletedWbsType,
  DeleteWbsType,
  UpdateWbsType,
  CreateWbsType,
  SelectWbsTypes,
  ClearWbsTypeUpdateError,
  ClearUpdatedWbsType,
  ClearSystemwbsesState,
  ImportItems,
  ClearImportedItems
} from './systemwbses.actions';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { RouterTestingModule } from '@angular/router/testing';

interface TestSchema {
  wbsItems: SystemwbsesState;
}

describe('WbsItemsFacade', () => {
  let facade: SystemwbsesFacade;
  let store: Store<TestSchema>;
  let createSystemWbses;

  beforeEach(() => {
    createSystemWbses = (
      id: string,
      code: string,
      name: string,
      order: number,
      parentWorkBreakDownTypeId: string,
      rootWorkBreakDownTypeId: string,
      wbsHierarchyId: string,
      isJobCostCategory: Date,
      lastModifiedBy: string,
      lastModified: Date,
      isOnline: boolean,
      wbses: WbsDto[],
      created: Date,
      createdBy: string,
      isDefault: boolean,
      wbsTypeClient: WbsTypeClients,
      clientId: string
    ): WbsTypeDto => ({
      id,
      code: null,
      name: name,
      order,
      parentWorkBreakDownTypeId: null,
      rootWorkBreakDownTypeId: null,
      wbsHierarchyId: null,
      isJobCostCategory: null,
      lastModified: new Date(),
      lastModifiedBy: null,
      isOnline,
      wbses,
      created: new Date(),
      createdBy: null,
      isDefault,
      wbsTypeClient,
      clientId
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('systemWbses', systemwbsesReducer, { initialState: initialSystemWbsesState }),
          EffectsModule.forFeature([SystemwbsesEffects]),
          HttpClientModule
        ],
        providers: [
          SystemwbsesFacade,
          Store,
          { provide: WorkBreakdownStructuresConfig, useValue: { wbsURI: 'http://localhost:60888/workbreakdowns' } }
        ]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule, RouterTestingModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(SystemwbsesFacade);
    });
    it('loadAllSystemWbses should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.loadAllSystemWbses();
        expect(dispatchSpy).toHaveBeenCalledWith(new LoadSystemwbses());
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('loadAllSystemWbses should not dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.loadAllSystemWbses('child');
        expect(dispatchSpy).not.toHaveBeenCalledWith(new LoadSystemwbses());
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('clearSelectedWbsTypes should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearSelectedWbsTypes();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearSelectedWbsTypes());
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('clearWbsTypeError should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearWbsTypeError();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearWbsTypeError());
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('clearDeletedWbsType should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearDeletedWbsType();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearDeletedWbsType());
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('selectWbsTypes should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.selectWbsTypes('2');
        expect(dispatchSpy).toHaveBeenCalledWith(new SelectWbsTypes('2'));
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('deleteWbsType should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.deleteWbsType('2');
        expect(dispatchSpy).toHaveBeenCalledWith(new DeleteWbsType('2'));
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('createWbs should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const wbsType = createSystemWbses('Product-AAA');
        facade.createWbs(wbsType);
        expect(dispatchSpy).toHaveBeenCalledWith(new CreateWbsType(wbsType));
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('updateWbsType should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const wbsType = createSystemWbses('Product-AAA');
        const patch = new JsonPatch();
        facade.updateWbsType(wbsType, patch);
        expect(dispatchSpy).toHaveBeenCalledWith(new UpdateWbsType(wbsType, patch));
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('clearWbsTypeUpdateError should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearWbsTypeUpdateError();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearWbsTypeUpdateError());
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('clearUpdatedWbsType should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearUpdatedWbsType();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearUpdatedWbsType());
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('clearSystemwbsesState should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearSystemwbsesState();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearSystemwbsesState());
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('importItems should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const data = new FormData();
        facade.importItems('new-id',data);
        expect(dispatchSpy).toHaveBeenCalledWith(new ImportItems('new-id',data));
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('clearImportItems should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearImportedItems();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearImportedItems());
        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});

export class SystemWbsesFacadeStub {
  static provide() { return { provide: SystemwbsesFacade, useFactory: () => new SystemWbsesFacadeStub() }}

  get isSystemWbsesLoaded$() { return of(true) }
  get allSystemWbses$() { return of([]) }
  get error$() { return of(undefined) }
  get getSelectedWbsTypes$() { return of(undefined) }
  get getUpdated$() { return of(undefined) }
  get deletedWbsType$() { return of(undefined) }
  get updateError$() { return of(undefined) }
  get itemsImported$() { return of(true) }

  loadAllSystemWbses() {}
  createWbs() {}
  selectWbsTypes() {}
  updateWbsType() {}
  clearSelectedWbsTypes() {}
  clearSystemwbsesState() {}
  clearWbsTypeError() {}
  clearDeletedWbsType() {}
  clearUpdatedWbsType() {}
  clearWbsTypeUpdateError() {}
  clearImportedItems() {}
  deleteWbsType() {}
  importItems() {}
}