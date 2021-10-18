import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { LayersEntity } from './layers.models';
import { LayersEffects } from './layers.effects';
import { LayersFacade } from './layers.facade';

import * as LayersSelectors from './layers.selectors';
import * as LayersActions from './layers.actions';
import { LAYERS_FEATURE_KEY, LayersState, initialState, reducer } from './layers.reducer';

interface TestSchema {
  layers: LayersState;
}

describe('LayersFacade', () => {
  let facade: LayersFacade;
  let store: Store<TestSchema>;
  const createLayersEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as LayersEntity);

  beforeEach(() => {});

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [StoreModule.forFeature(LAYERS_FEATURE_KEY, reducer), EffectsModule.forFeature([LayersEffects])],
        providers: [LayersFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(LayersFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async (done) => {
      try {
        let list = await readFirst(facade.allLayers$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(LayersActions.loadLayers());

        list = await readFirst(facade.allLayers$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `loadLayersSuccess` to manually update list
     */
    it('allLayers$ should return the loaded list; and loaded flag == true', async (done) => {
      try {
        let list = await readFirst(facade.allLayers$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(
          LayersActions.loadLayersSuccess({
            layers: [createLayersEntity('AAA'), createLayersEntity('BBB')],
          })
        );

        list = await readFirst(facade.allLayers$);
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
