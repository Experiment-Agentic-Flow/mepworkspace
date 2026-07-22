import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';

import * as LoadActions from './load.actions';
import { LoadEffects } from './load.effects';
import { LoadFacade } from './load.facade';
import { LoadEntity } from './load.models';
import { LOAD_FEATURE_KEY, LoadState, initialLoadState, loadReducer } from './load.reducer';
import * as LoadSelectors from './load.selectors';
import { HttpClientModule } from '@angular/common/http';
import { LoadDataAccessConfig } from '../config/load.config';
import { Observable } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';

interface TestSchema {
  load: LoadState;
}

describe('LoadFacade', () => {
  let facade: LoadFacade;
  let store: Store<TestSchema>;
  // const createLoadEntity = (id: string, name = ''): LoadEntity => ({
  //   id,
  //   name: name || `name-${id}`,
  // });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(LOAD_FEATURE_KEY, loadReducer),
          EffectsModule.forFeature([LoadEffects]),
          HttpClientModule,
        ],
        providers: [LoadFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          CustomFeatureModule,
          HttpClientModule,
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
              defaultLang: 'en',
            },
          }),
        ],
        providers: [LoadDataAccessConfig],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(LoadFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loaded == false when facade is initialized', async () => {
      //let list = await firstValueFrom(facade.allLoad$);
      let isLoaded = await firstValueFrom(facade.isLoaded$);

      // expect(list.length).toBe(0);
      // expect(isLoaded).toBe(false);

      // facade.init();

      // list = await firstValueFrom(facade.allLoad$);
      // isLoaded = await firstValueFrom(facade.loaded$);

      // expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);
    });

    /**
     * Use `loadLoadSuccess` to manually update list
     */
    // it('allLoad$ should return the loaded list; and loaded flag == true', async () => {
    //   let list = await firstValueFrom(facade.allLoad$);
    //   let isLoaded = await firstValueFrom(facade.loaded$);

    //   expect(list.length).toBe(0);
    //   expect(isLoaded).toBe(false);

    //   store.dispatch(
    //     LoadActions.loadLoadSuccess({
    //       load: [createLoadEntity('AAA'), createLoadEntity('BBB')],
    //     })
    //   );

    //   list = await firstValueFrom(facade.allLoad$);
    //   isLoaded = await firstValueFrom(facade.loaded$);

    //   expect(list.length).toBe(2);
    //   expect(isLoaded).toBe(true);
    // });
  });
});
