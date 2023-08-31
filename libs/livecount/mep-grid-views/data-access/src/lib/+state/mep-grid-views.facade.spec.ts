import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { readFirst } from '@nx/angular/testing';

import * as MepGridViewsActions from './mep-grid-views.actions';
import { MepGridViewsEffects } from './mep-grid-views.effects';
import { MepGridViewsFacade } from './mep-grid-views.facade';
import { MepGridViewsEntity } from './mep-grid-views.models';
import {
  MEP_GRID_VIEWS_FEATURE_KEY,
  MepGridViewsState,
  initialMepGridViewsState,
  mepGridViewsReducer,
} from './mep-grid-views.reducer';
import * as MepGridViewsSelectors from './mep-grid-views.selectors';

interface TestSchema {
  mepGridViews: MepGridViewsState;
}

describe('MepGridViewsFacade', () => {
  let facade: MepGridViewsFacade;
  let store: Store<TestSchema>;
  const createMepGridViewsEntity = (id: string, name = ''): MepGridViewsEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(MEP_GRID_VIEWS_FEATURE_KEY, mepGridViewsReducer),
          EffectsModule.forFeature([MepGridViewsEffects]),
        ],
        providers: [MepGridViewsFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(MepGridViewsFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async () => {
      let list = await readFirst(facade.allMepGridViews$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      facade.init();

      list = await readFirst(facade.allMepGridViews$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(true);
    });

    /**
     * Use `loadMepGridViewsSuccess` to manually update list
     */
    it('allMepGridViews$ should return the loaded list; and loaded flag == true', async () => {
      let list = await readFirst(facade.allMepGridViews$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      store.dispatch(
        MepGridViewsActions.loadMepGridViewsSuccess({
          mepGridViews: [createMepGridViewsEntity('AAA'), createMepGridViewsEntity('BBB')],
        })
      );

      list = await readFirst(facade.allMepGridViews$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
    });
  });
});
