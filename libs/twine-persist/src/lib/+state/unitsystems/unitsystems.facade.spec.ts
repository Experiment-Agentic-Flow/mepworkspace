import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { UnitsystemsEffects } from './unitsystems.effects';
import { UnitsystemsFacade } from './unitsystems.facade';

import { LoadUnitsystems, UnitsystemsLoaded, ClearUnitSystems } from './unitsystems.actions';
import { UnitsystemsState, initialStateUnitSystems, unitSystemReducer } from './unitsystems.reducer';
import { UnitSystemDto } from 'libs/twine-persist/src/lib/units/models/dto/unitsystem';
import { HttpClientModule } from '@angular/common/http';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';

interface TestSchema {
  unitsystems: UnitsystemsState;
}

describe('UnitsystemsFacade', () => {
  let facade: UnitsystemsFacade;
  let store: Store<TestSchema>;
  let createUnitsystems;

  beforeEach(() => {
    createUnitsystems = (id: string, name = '', localizedSystemName= ''): UnitSystemDto => ({
      id,
      systemName: name || `name-${id}`,
      localizedSystemName
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          HttpClientModule,
          StoreModule.forFeature('unitsystems', unitSystemReducer, { initialState: initialStateUnitSystems }),
          EffectsModule.forFeature([UnitsystemsEffects])
        ],
        providers: [UnitsystemsFacade, { provide: TwinePersistConfigService, useValue: { unitURI: "http://localhost:49791/units" }  }]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(UnitsystemsFacade);
    });

    it('allUnitTypes$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allUnitsystems$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new UnitsystemsLoaded([createUnitsystems('AAA'), createUnitsystems('BBB')]));

        list = await readFirst(facade.allUnitsystems$);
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

        facade.loadAllUnitSystems();
        expect(dispatchSpy).toHaveBeenCalledWith(new LoadUnitsystems());
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('clearUnitTypes should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearUnitSystems();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearUnitSystems());
        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});
