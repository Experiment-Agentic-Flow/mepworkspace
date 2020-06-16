import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';
import { HttpClientModule } from '@angular/common/http';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { NxModule } from '@nrwl/nx';

import { SystemwbsesEffects } from './systemwbses.effects';
import { SystemwbsesFacade } from './systemwbses.facade';


import { SystemwbsesState, initialSystemWbsesState, systemwbsesReducer } from './systemwbses.reducer';
import { WbsDto } from 'libs/twine-persist/src/lib/wbses/models/dto/wbs';
import { WbsTypeDto, WbsTypeClients } from 'libs/twine-persist/src/lib/wbses/models/dto/wbstype';
import { LoadSystemwbses, ClearSelectedWbsTypes, ClearWbsTypeError, ClearDeletedWbsType, DeleteWbsType, UpdateWbsType, CreateWbsType, SelectWbsTypes, ClearWbsTypeUpdateError, ClearUpdatedWbsType } from './systemwbses.actions';
import { JsonPatch } from '../../CrudService';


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
          SystemwbsesFacade, Store,
          { provide: TwinePersistConfigService, useValue: { wbsURI: 'http://localhost:60888/workbreakdowns' } }
        ]
      })
      class CustomFeatureModule { }

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule { }
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(SystemwbsesFacade);
    });
    it('loadAllSystemWbses should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.loadAllSystemWbses();
        expect(dispatchSpy).toHaveBeenCalledWith(new LoadSystemwbses());
        done();
      } catch (err) {
        done.fail(err);
      }
    });
     it('clearSelectedWbsTypes should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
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
        const storeStub = TestBed.get(Store);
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
        const storeStub = TestBed.get(Store);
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
        const storeStub = TestBed.get(Store);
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
        const storeStub = TestBed.get(Store);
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
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        let wbsType = createSystemWbses('Product-AAA');
        facade.createWbs(wbsType);
        expect(dispatchSpy).toHaveBeenCalledWith(new CreateWbsType(wbsType));
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('updateWbsType should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        let wbsType = createSystemWbses('Product-AAA');
        let patch = new JsonPatch();
        facade.updateWbsType(wbsType, patch);
        expect(dispatchSpy).toHaveBeenCalledWith(new UpdateWbsType(wbsType, patch));
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('clearWbsTypeUpdateError should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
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
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearUpdatedWbsType();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearUpdatedWbsType());
        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});
