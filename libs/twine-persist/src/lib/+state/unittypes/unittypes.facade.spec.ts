import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { UnittypesEffects } from './unittypes.effects';
import { UnittypesFacade } from './unittypes.facade';


import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { LoadUnittypes, UnittypesLoaded, ClearUnitTypes } from './unittypes.actions';
import { UnittypesState, initialStateUnitType, unitTypeReducer } from './unittypes.reducer';
import { UnitTypeDto } from 'libs/twine-persist/src/lib/units/models/dto/unittype';
import { HttpClientModule } from '@angular/common/http';

interface TestSchema {
  unittypes: UnittypesState;
}

describe('UnittypesFacade', () => {
  let facade: UnittypesFacade;
  let store: Store<TestSchema>;
  let createUnittypes;

  beforeEach(() => {
    createUnittypes = (id: string, name = '', localizedTypeName='', iconName: string = ''): UnitTypeDto => ({
      id,
      typeName: name || `name-${id}`,
      localizedTypeName,
      iconName
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          HttpClientModule,
          StoreModule.forFeature('unittypes', unitTypeReducer, { initialState: initialStateUnitType }),
          EffectsModule.forFeature([UnittypesEffects])
        ],
        providers: [UnittypesFacade, { provide: TwinePersistConfigService, useValue: { unitURI: "http://localhost:49791/units" }  }]
      })
      class CustomFeatureModule { }

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule { }
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(UnittypesFacade);
    });

    it('allUnitTypes$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allUnittypes$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new UnittypesLoaded([createUnittypes('AAA'), createUnittypes('BBB')]));

        list = await readFirst(facade.allUnittypes$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('loadAllUnit should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.loadAllUnitTypes();
        expect(dispatchSpy).toHaveBeenCalledWith(new LoadUnittypes());
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('clearUnitTypes should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearUnitTypes();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearUnitTypes());
        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});
