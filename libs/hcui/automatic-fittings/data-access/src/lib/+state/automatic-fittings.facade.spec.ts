import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { NxModule } from '@nrwl/angular';

import { AutomaticFittingsEffects } from './automatic-fittings.effects';
import { AutomaticFittingsFacade } from './automatic-fittings.facade';
import { AutomaticFittingsState, AUTOMATIC_FITTINGS_FEATURE_KEY, initialState, reducer } from './automatic-fittings.reducer';

interface TestSchema {
  automaticFittings: AutomaticFittingsState;
}

describe('AutomaticFittingsFacade', () => {
  let facade: AutomaticFittingsFacade;
  let store: Store<TestSchema>;

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(AUTOMATIC_FITTINGS_FEATURE_KEY, reducer),
          EffectsModule.forFeature([AutomaticFittingsEffects]),
        ],
        providers: [AutomaticFittingsFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(AutomaticFittingsFacade);
    });

  });
});
