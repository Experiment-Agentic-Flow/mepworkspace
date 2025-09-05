import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';

import * as SinglelinediagramActions from './singlelinediagram.actions';
import { SinglelinediagramEffects } from './singlelinediagram.effects';
import { SinglelinediagramFacade } from './singlelinediagram.facade';
import { SinglelinediagramEntity } from './singlelinediagram.models';
import {
  SINGLELINEDIAGRAM_FEATURE_KEY,
  SinglelinediagramState,
  initialSinglelinediagramState,
  singlelinediagramReducer,
} from './singlelinediagram.reducer';
import * as SinglelinediagramSelectors from './singlelinediagram.selectors';

interface TestSchema {
  singlelinediagram: SinglelinediagramState;
}

describe('SinglelinediagramFacade', () => {
  let facade: SinglelinediagramFacade;
  let store: Store<TestSchema>;
  const createSinglelinediagramEntity = (id: string, name = ''): SinglelinediagramEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(SINGLELINEDIAGRAM_FEATURE_KEY, singlelinediagramReducer),
          EffectsModule.forFeature([SinglelinediagramEffects]),
        ],
        providers: [SinglelinediagramFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(SinglelinediagramFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async () => {
      let list = await firstValueFrom(facade.allSinglelinediagram$);
      let isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      facade.init();

      list = await firstValueFrom(facade.allSinglelinediagram$);
      isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(true);
    });

    /**
     * Use `loadSinglelinediagramSuccess` to manually update list
     */
    it('allSinglelinediagram$ should return the loaded list; and loaded flag == true', async () => {
      let list = await firstValueFrom(facade.allSinglelinediagram$);
      let isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      store.dispatch(
        SinglelinediagramActions.loadSinglelinediagramSuccess({
          singlelinediagram: [createSinglelinediagramEntity('AAA'), createSinglelinediagramEntity('BBB')],
        })
      );

      list = await firstValueFrom(facade.allSinglelinediagram$);
      isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
    });
  });
});
