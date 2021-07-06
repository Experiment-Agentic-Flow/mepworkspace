import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { SymbolPointsEntity } from './symbol-points.models';
import { SymbolPointsEffects } from './symbol-points.effects';
import { SymbolPointsFacade } from './symbol-points.facade';

import * as SymbolPointsSelectors from './symbol-points.selectors';
import * as SymbolPointsActions from './symbol-points.actions';
import { SYMBOL_POINTS_FEATURE_KEY, State, initialState, reducer } from './symbol-points.reducer';

interface TestSchema {
  symbolPoints: State;
}

describe('SymbolPointsFacade', () => {
  let facade: SymbolPointsFacade;
  let store: Store<TestSchema>;
  const createSymbolPointsEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as SymbolPointsEntity);

  beforeEach(() => {});

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(SYMBOL_POINTS_FEATURE_KEY, reducer),
          EffectsModule.forFeature([SymbolPointsEffects]),
        ],
        providers: [SymbolPointsFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(SymbolPointsFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async (done) => {
      try {
        let list = await readFirst(facade.allSymbolPoints$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(SymbolPointsActions.loadSymbolPoints());

        list = await readFirst(facade.allSymbolPoints$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `loadSymbolPointsSuccess` to manually update list
     */
    it('allSymbolPoints$ should return the loaded list; and loaded flag == true', async (done) => {
      try {
        let list = await readFirst(facade.allSymbolPoints$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(
          SymbolPointsActions.loadSymbolPointsSuccess({
            symbolPoints: [createSymbolPointsEntity('AAA'), createSymbolPointsEntity('BBB')],
          })
        );

        list = await readFirst(facade.allSymbolPoints$);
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
