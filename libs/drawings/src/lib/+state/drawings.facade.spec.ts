import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst, cold } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { DrawingsEffects } from './drawings.effects';
import { DrawingsFacade } from './drawings.facade';

import { drawingsQuery } from './drawings.selectors';
import { LoadDrawings, DrawingsLoaded } from './drawings.actions';
import {
  DrawingsState,
  Drawing,
  initialState,
  drawingsReducer
} from './drawings.reducer';
import { DrawingsService } from '../services/drawings.service';

interface TestSchema {
  drawings: DrawingsState;
}

describe('DrawingsFacade', () => {
  let facade: DrawingsFacade;
  let store: Store<TestSchema>;
  let createDrawings;

  beforeEach(() => {
    createDrawings = (id: string, name = ''): Drawing => (<any>{
      name: name
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('drawings', drawingsReducer, { initialState }),
          EffectsModule.forFeature([DrawingsEffects])
        ],
        providers: [
          DrawingsFacade,
          { provide: DrawingsService, useValue: { getDrawingByJob() { return cold('a|', []); } } }
        ]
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
      facade = TestBed.get(DrawingsFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allDrawings$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allDrawings$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `DrawingsLoaded` to manually submit list for state management
     */
    it('allDrawings$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allDrawings$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(
          new DrawingsLoaded([createDrawings('AAA'), createDrawings('BBB')])
        );

        list = await readFirst(facade.allDrawings$);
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
