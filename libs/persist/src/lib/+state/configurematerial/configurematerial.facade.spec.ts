import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { ConfigureEffects } from './configurematerial.effects';
import { ConfigureMaterialFacade } from './configurematerial.facade';

import { configureMaterialQuery } from './configurematerial.selectors';

import {
  ConfigureMaterialState,
  ConfigureMaterialView,
  configureMaterialInitialState,
  configureReducer
} from './configurematerial.reducer';
import { ConfigureMaterialLoadedByEstimate } from './configurematerial.actions';
import { PersistConfigService } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';

interface TestSchema {
  configure: ConfigureMaterialState;
}

describe('ConfigureMaterialFacade', () => {
  let facade: ConfigureMaterialFacade;
  let store: Store<TestSchema>;
  let createConfigure;

  beforeEach(() => {
    createConfigure = (id: string, systemName = ''): ConfigureMaterialView => ({
      id: '123',
      systemName: 'cookies',
      systemColor: 'black',
      materialJointList: null,
      createdDate: null,
      modifiedDate: null,
      estimateid: '123',
      context: 'SEED',
      update: false
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          HttpClientTestingModule,
          StoreModule.forFeature('configurematerial', configureReducer, { initialState: configureMaterialInitialState }),
          EffectsModule.forFeature([ConfigureEffects])
        ],
        providers: [ConfigureMaterialFacade, { provide: PersistConfigService, useValue: {}}]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [
          NxModule.forRoot(),
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          CustomFeatureModule
        ]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(ConfigureMaterialFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    // UT FIX TODO
    // it('loadAll() should return empty list with loaded == true', async done => {
    //   try {
    //     let list = await readFirst(facade.allConfigureMaterialByEstimate$);
    //     let isLoaded = await readFirst(facade.loadedConfigureMaterialByEstimate$);

    //     expect(list.length).toBe(0);
    //     expect(isLoaded).toBe(false);

    //     facade.loadAllConfigureMaterialByEstimate('123', 'SEED');

    //     list = await readFirst(facade.allConfigureMaterialByEstimate$);
    //     isLoaded = await readFirst(facade.loadedConfigureMaterialByEstimate$);

    //     expect(list.length).toBe(0);
    //     expect(isLoaded).toBe(true);

    //     done();
    //   } catch (err) {
    //     done.fail(err);
    //   }
    // });

    /**
     * Use `ConfigureLoaded` to manually submit list for state management
     */
    // UT FIX TODO
    // it('allConfigure$ should return the loaded list; and loaded flag == true', async done => {
    //   try {
    //     let list = await readFirst(facade.allConfigureMaterialByEstimate$);
    //     let isLoaded = await readFirst(facade.loadedConfigureMaterialByEstimate$);

    //     expect(list.length).toBe(0);
    //     expect(isLoaded).toBe(false);

    //     store.dispatch(
    //       new ConfigureMaterialLoadedByEstimate([createConfigure('AAA'), createConfigure('BBB')])
    //     );

    //     list = await readFirst(facade.allConfigureMaterialByEstimate$);
    //     isLoaded = await readFirst(facade.loadedConfigureMaterialByEstimate$);

    //     expect(list.length).toBe(2);
    //     expect(isLoaded).toBe(true);

    //     done();
    //   } catch (err) {
    //     done.fail(err);
    //   }
    // });
  });
});
