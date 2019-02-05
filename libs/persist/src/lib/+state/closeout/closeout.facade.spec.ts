import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { CloseoutEffects } from './closeout.effects';
import { CloseoutFacade } from './closeout.facade';

import { closeoutQuery } from './closeout.selectors';
import { LoadAllLaborTotals, AllLaborTotalsLoaded } from './closeout.actions';
import { CloseoutState, Entity, initialState, closeoutReducer } from './closeout.reducer';

interface TestSchema {
  closeout: CloseoutState;
}

describe('CloseoutFacade', () => {
  let facade: CloseoutFacade;
  let store: Store<TestSchema>;
  let createCloseout;

  beforeEach(() => {
    createCloseout = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('closeout', closeoutReducer, { initialState }),
          EffectsModule.forFeature([CloseoutEffects])
        ],
        providers: [CloseoutFacade]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(CloseoutFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allCloseout$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allCloseout$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `CloseoutLoaded` to manually submit list for state management
     */
    it('allCloseout$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allCloseout$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new AllLaborTotalsLoaded([createCloseout('AAA'), createCloseout('BBB')]));

        list = await readFirst(facade.allCloseout$);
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
