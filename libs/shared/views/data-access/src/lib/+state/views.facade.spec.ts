import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { NxModule } from '@nrwl/angular';
import { readFirst } from '@nrwl/angular/testing';

import * as ViewsActions from './views.actions';
import { ViewsEffects } from './views.effects';
import { ViewsFacade } from './views.facade';
import { ViewsEntity } from './views.models';
import { VIEWS_FEATURE_KEY, State, initialState, reducer } from './views.reducer';
import * as ViewsSelectors from './views.selectors';

interface TestSchema {
  views: State;
}

describe('ViewsFacade', () => {
  let facade: ViewsFacade;
  let store: Store<TestSchema>;
  const createViewsEntity = (id: string, name = ''): ViewsEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [StoreModule.forFeature(VIEWS_FEATURE_KEY, reducer), EffectsModule.forFeature([ViewsEffects])],
        providers: [ViewsFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(ViewsFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async () => {
      let list = await readFirst(facade.allViews$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      facade.init();

      list = await readFirst(facade.allViews$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(true);
    });

    /**
     * Use `loadViewsSuccess` to manually update list
     */
    it('allViews$ should return the loaded list; and loaded flag == true', async () => {
      let list = await readFirst(facade.allViews$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      store.dispatch(
        ViewsActions.loadViewsSuccess({
          views: [createViewsEntity('AAA'), createViewsEntity('BBB')],
        })
      );

      list = await readFirst(facade.allViews$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
    });
  });
});
