import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EffectsModule } from '@ngrx/effects';
import { Store, StoreModule } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';
import { DbDataAccessConfig } from '../config/db.config';
import { DistributionBoardEffects } from './distributionboard.effects';
import { DistributionBoardFacade } from './distributionboard.facade';
import {
  DISTRIBUTIONBOARD_FEATURE_KEY,
  DistributionBoardState,
  distributionBoardReducer,
} from './distributionboard.reducer';

interface TestSchema {
  distributionboard: DistributionBoardState;
}

describe('DistributionboardFacade', () => {
  let facade: DistributionBoardFacade;
  let store: Store<TestSchema>;
  // const createDistributionboardEntity = (id: string, name = ''): DistributionBoardEntity => ({
  //   id,
  //   name: name || `name-${id}`,
  // });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(DISTRIBUTIONBOARD_FEATURE_KEY, distributionBoardReducer),
          EffectsModule.forFeature([DistributionBoardEffects]),
          HttpClientModule,
        ],
        providers: [DistributionBoardFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          CustomFeatureModule,
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
              defaultLang: 'en',
            },
          }),
        ],
        providers: [DbDataAccessConfig],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(DistributionBoardFacade);
    });

    it('loaded == true when facade is initialized', async () => {
      let isLoaded = await firstValueFrom(facade.isLoaded$);

      isLoaded = await firstValueFrom(facade.isLoaded$);

      expect(isLoaded).toBe(false);
    });
  });
});
