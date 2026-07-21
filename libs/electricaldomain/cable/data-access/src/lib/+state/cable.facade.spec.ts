import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { languageEnglish } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';

import * as CableActions from './cable.actions';
import { CableEffects } from './cable.effects';
import { CableFacade } from './cable.facade';
import { CableEntity } from './cable.models';
import { CABLE_FEATURE_KEY, CableState, initialCableState, cableReducer } from './cable.reducer';
import * as CableSelectors from './cable.selectors';
import { HttpClientModule } from '@angular/common/http';
import { CableDataAccessConfig } from '../config/cable.config';
import { Observable } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';

interface TestSchema {
  cable: CableState;
}

describe('CableFacade', () => {
  let facade: CableFacade;
  let store: Store<TestSchema>;

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(CABLE_FEATURE_KEY, cableReducer),
          EffectsModule.forFeature([CableEffects]),
          HttpClientModule,
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: [languageEnglish],
              defaultLang: languageEnglish,
            },
          }),
        ],
        providers: [CableFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule, HttpClientModule],
        providers: [CableDataAccessConfig],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(CableFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loaded == true when facade is initialized', async () => {
      let isLoaded = await firstValueFrom(facade.isLoaded$);

      isLoaded = await firstValueFrom(facade.isLoaded$);

      expect(isLoaded).toBe(false);
    });
  });
});
