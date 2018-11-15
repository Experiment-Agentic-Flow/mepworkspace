import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { ConfigureEffects } from './configure.effects';
import { ConfigureFacade } from './configure.facade';

import { configureQuery } from './configure.selectors';
import { LoadConfigure, ConfigureLoaded } from './configure.actions';
import {
  ConfigureState,
  Configure,
  configureInitialState,
  configureReducer
} from './configure.reducer';

interface TestSchema {
  configure: ConfigureState;
}

describe('ConfigureFacade', () => {
  let facade: ConfigureFacade;
  let store: Store<TestSchema>;
  let createConfigure;

  beforeEach(() => {
    createConfigure = (id: string, systemName = ''): Configure => ({
      id: '123',
      systemName: 'cookies',
      systemColor: 'black',
      materialJointList: null,
      createdDate: null,
      modifiedDate: null,
      estimateid: '123',
      update: false
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('configure', configureReducer, { initialState: configureInitialState }),
          EffectsModule.forFeature([ConfigureEffects])
        ],
        providers: [ConfigureFacade]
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
      facade = TestBed.get(ConfigureFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allConfigure$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll('123');

        list = await readFirst(facade.allConfigure$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `ConfigureLoaded` to manually submit list for state management
     */
    it('allConfigure$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allConfigure$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(
          new ConfigureLoaded([createConfigure('AAA'), createConfigure('BBB')])
        );

        list = await readFirst(facade.allConfigure$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});
