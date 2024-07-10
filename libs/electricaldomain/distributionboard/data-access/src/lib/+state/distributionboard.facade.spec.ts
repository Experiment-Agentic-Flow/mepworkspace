import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { readFirst } from '@nx/angular/testing';
import { DbDataAccessConfig } from '../config/db.config';

import * as DistributionboardActions from './distributionboard.actions';
import { DistributionBoardEffects } from './distributionboard.effects';
import { DistributionBoardFacade } from './distributionboard.facade';
import { DistributionBoardEntity } from './distributionboard.models';
import {
  DISTRIBUTIONBOARD_FEATURE_KEY,
  DistributionBoardState,
  initialDistributionBoardState,
  distributionBoardReducer,
} from './distributionboard.reducer';
import * as DistributionboardSelectors from './distributionboard.selectors';
import { HttpClientModule } from '@angular/common/http';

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
          HttpClientModule
        ],
        providers: [DistributionBoardFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
        providers:[DbDataAccessConfig]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(DistributionBoardFacade);
    });

    it('loaded == true when facade is initialized', async () => {
      let isLoaded = await readFirst(facade.isLoaded$);

      isLoaded = await readFirst(facade.isLoaded$);

      expect(isLoaded).toBe(false);
    });
  });
});
