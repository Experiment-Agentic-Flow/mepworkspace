import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { ContentDataEffects } from './content-data.effects';
import { ContentDataFacade } from './content-data.facade';

import { contentDataQuery } from './content-data.selectors';
import { LoadContentData, ContentDataLoaded } from './content-data.actions';
import { ContentDataState, Entity, initialState, reducer } from './content-data.reducer';

interface TestSchema {
  contentData: ContentDataState;
}

describe('ContentDataFacade', () => {
  let facade: ContentDataFacade;
  let store: Store<TestSchema>;
  let createContentData;

  beforeEach(() => {
    createContentData = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('contentData', reducer, { initialState }),
          EffectsModule.forFeature([ContentDataEffects])
        ],
        providers: [ContentDataFacade]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(ContentDataFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allContentData$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allContentData$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `ContentDataLoaded` to manually submit list for state management
     */
    it('allContentData$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allContentData$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new ContentDataLoaded([createContentData('AAA'), createContentData('BBB')]));

        list = await readFirst(facade.allContentData$);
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
