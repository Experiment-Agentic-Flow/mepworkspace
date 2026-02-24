import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { readFirst } from '@nx/angular/testing';

import * as BulkEditActions from './bulkedit.actions';
import { BulkEditEffects } from './bulkedit.effects';
import { BulkEditFacade } from './bulkedit.facade';
import { BulkEditEntity } from './bulkedit.models';
import { BULK_EDIT_FEATURE_KEY, BulkEditState, initialBulkEditState, bulkEditReducer } from './bulkedit.reducer';
import * as BulkEditSelectors from './bulkedit.selectors';

interface TestSchema {
  bulkEdit: BulkEditState;
}

describe('BulkEditFacade', () => {
  let facade: BulkEditFacade;
  let store: Store<TestSchema>;
  const createBulkEditEntity = (id: string, name = ''): BulkEditEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(BULK_EDIT_FEATURE_KEY, bulkEditReducer),
          EffectsModule.forFeature([BulkEditEffects]),
        ],
        providers: [BulkEditFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(BulkEditFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async () => {
      let list = await readFirst(facade.allBulkEdit$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      facade.init();

      list = await readFirst(facade.allBulkEdit$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(true);
    });

    /**
     * Use `loadBulkEditSuccess` to manually update list
     */
    it('allBulkEdit$ should return the loaded list; and loaded flag == true', async () => {
      let list = await readFirst(facade.allBulkEdit$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      store.dispatch(
        BulkEditActions.loadBulkEditSuccess({
          bulkEdit: [createBulkEditEntity('AAA'), createBulkEditEntity('BBB')],
        })
      );

      list = await readFirst(facade.allBulkEdit$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
    });
  });
});
